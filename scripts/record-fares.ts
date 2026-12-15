/**
 * Records prices read from an airline's website (plan item C-13), from a sheet typed in under
 * data/fares/: one price per city pair, the lowest seen that day. Each becomes a validated price
 * (owner, 2026-12-15) on the airline's record for that pair, so it is the one the public pages show,
 * in one "Prix ajouté" batch per pair: the route workspace's "Défaire" removes it. A price already
 * recorded from the same sheet is skipped, so the script can run twice. A pair with no airline-on-route
 * is reported and skipped: prices follow schedules, they do not create routes.
 *
 *   npx tsx scripts/record-fares.ts aircongo-2026-12-15                          local, preview
 *   npx tsx scripts/record-fares.ts aircongo-2026-12-15 --apply                  local, write
 *   npx tsx scripts/record-fares.ts aircongo-2026-12-15 --production             production, preview
 *   npx tsx scripts/record-fares.ts aircongo-2026-12-15 --production --apply     production, write
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { pgConfig } from "../lib/dbConnection";
import { PrismaClient, type Prisma } from "../lib/generated/prisma/client";
import { alreadyRecorded, sheetNote, type FareSheet } from "../lib/fareSheet";
import { formatDayMonth, formatPrice } from "../lib/format";
import { aircongoFares20261215 } from "../data/fares/aircongo-2026-12-15";

const SHEETS: Record<string, FareSheet> = { "aircongo-2026-12-15": aircongoFares20261215 };

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("--"));
const sheet = name ? SHEETS[name] : undefined;
if (!sheet) {
  console.error(`Usage: npx tsx scripts/record-fares.ts <${Object.keys(SHEETS).join("|")}> [--production] [--apply]`);
  process.exit(1);
}
const production = args.includes("--production");
const apply = args.includes("--apply");

// Never dotenv/config: .env holds production. Local unless --production says otherwise.
const env = (file: string) => {
  try {
    return parse(readFileSync(file));
  } catch {
    return {};
  }
};
const isLocal = (url: string) => ["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname);
const url = production ? env(".env").DATABASE_URL : env(".env.local").DATABASE_URL;
if (!url) throw new Error(production ? "No DATABASE_URL in .env" : "No DATABASE_URL in .env.local");
if (!production && !isLocal(url)) throw new Error("Without --production the target must be the local database");
if (production && isLocal(url)) throw new Error("--production points at a local database: check .env");

const prisma = new PrismaClient({ adapter: new PrismaPg(pgConfig(url)) });
const ACTOR = "script:record-fares";
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const label = (amount: number) => `${formatPrice(amount)}${sheet!.fareName ?? sheet!.cabin ? ` (${sheet!.fareName ?? sheet!.cabin})` : ""}`;

async function main() {
  const s = sheet!;
  const airline = await prisma.airline.findUniqueOrThrow({ where: { code: s.airline } });
  const routeAirlines = await prisma.routeAirline.findMany({
    where: { airlineId: airline.id },
    include: {
      route: { include: { origin: true, destination: true } },
      fares: { orderBy: { observedAt: "desc" } },
    },
  });
  const byPair = new Map(routeAirlines.map((ra) => [`${ra.route.origin.code}-${ra.route.destination.code}`, ra]));

  console.log(`Target: ${new URL(url!).hostname} (${production ? "PRODUCTION" : "local"}) · ${apply ? "APPLY" : "preview, nothing is changed"}`);
  console.log(`${airline.name}: ${s.label} (${s.sourceUrl}), seen on ${s.readOn}\n`);
  console.log("Pair      new price  travel date  flight  dates  shown now");

  const todo: { pair: string; ra: (typeof routeAirlines)[number]; fare: FareSheet["fares"][number] }[] = [];
  let skipped = 0;
  for (const fare of [...s.fares].sort((a, b) => `${a.from}-${a.to}`.localeCompare(`${b.from}-${b.to}`))) {
    const pair = `${fare.from}-${fare.to}`;
    const ra = byPair.get(pair);
    if (!ra) {
      console.log(`${pair.padEnd(10)}no ${s.airline} airline-on-route: skipped`);
      skipped++;
      continue;
    }
    const shown = ra.fares.find((f) => f.reviewStatus === "APPROVED");
    const now = shown ? `${formatPrice(String(shown.amount))}, ${formatDayMonth(shown.observedAt)}` : "none";
    const done = alreadyRecorded(ra.fares, fare, s);
    console.log(
      `${pair.padEnd(10)}${String(fare.amount).padEnd(11)}${fare.travelDate.padEnd(13)}${(fare.flightNumber ?? "-").padEnd(8)}${String(fare.dates).padEnd(7)}${now}` +
        `${ra.isPublished ? "" : " (unpublished)"}${done ? "  · already recorded" : ""}`,
    );
    if (done) skipped++;
    else todo.push({ pair, ra, fare });
  }
  console.log(`\nTotal: ${todo.length} prices to record, ${skipped} skipped.`);
  if (!apply) {
    console.log("Preview only. Run again with --apply to write.");
    return;
  }

  const observedAt = toDate(s.readOn);
  for (const { pair, ra, fare } of todo) {
    await prisma.$transaction(async (tx) => {
      const data: Prisma.FareObservationUncheckedCreateInput = {
        id: randomUUID(),
        routeAirlineId: ra.id,
        amount: fare.amount,
        currency: "USD",
        kind: "QUOTE",
        tripType: "ONE_WAY",
        fareName: s.fareName,
        cabin: s.cabin,
        flightNumber: fare.flightNumber,
        travelDate: toDate(fare.travelDate),
        observedAt,
        source: "AIRLINE_WEBSITE",
        sourceUrl: s.sourceUrl,
        note: sheetNote(fare),
        reviewStatus: "APPROVED",
      };
      const summary = `Prix ajouté : ${label(fare.amount)} pour le vol du ${formatDayMonth(toDate(fare.travelDate))}, observé le ${formatDayMonth(observedAt)} (${s.label})`;
      const batch = await tx.changeBatch.create({
        data: { actor: ACTOR, routeId: ra.routeId, routeAirlineId: ra.id, action: "FARE_ADD", summary, params: { sheet: name!, sourceUrl: s.sourceUrl } },
      });
      const row = await tx.fareObservation.create({ data });
      await tx.changeLog.create({
        data: {
          actor: ACTOR, entity: "FareObservation", entityId: row.id, action: "CREATE", summary,
          routeId: ra.routeId, batchId: batch.id, changes: JSON.parse(JSON.stringify(row)),
        },
      });
    });
    console.log(`  ✓ ${pair}`);
  }
  console.log("Done.");
  // O-14: the site caches its reads; a script bypasses the back office, so nothing tells it.
  console.log("The public pages show this within the hour (lib/publicDb.ts), or at once after any save in the back office.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
