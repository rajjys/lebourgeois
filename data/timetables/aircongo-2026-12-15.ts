/**
 * Air Congo, Kinshasa ↔ Lubumbashi, read on 2026-12-15 from the online booking that air-congo.com's
 * "Réserver un vol" opens (Ethiopian's booking site; Air Congo sells its flights under ET numbers,
 * aircraft "/AIR CONGO S.A."). Air Congo's own "Horaire des vols" page only links a PDF from
 * April 2025, which is out of date (it has one Lubumbashi → Kinshasa flight, at 19:10).
 *
 * Seen (local times, Boeing 737-800, nonstop):
 * - Kinshasa → Lubumbashi on 17 and 18 Dec: ET60 08:00–11:30 and ET62 15:00–18:30. The 7-day view
 *   (15–21 Dec) lists one of the two as the lowest fare every day.
 * - Lubumbashi → Kinshasa on 17 Dec: ET61 12:30–14:00 and ET63 19:30–21:00. The 7-day view
 *   (15–19 Dec) lists one of the two every day.
 * The four are entered as daily (owner, 2026-12-15). ET60 and ET61 were already in production,
 * typed daily by the owner on 2 Dec.
 *
 * Seen once and left out until checked again: ET66 Kinshasa 09:00 → Mbuji-Mayi 11:45/12:30 →
 * Lubumbashi 13:55 (Friday 18 Dec); ET68 Lubumbashi 08:30 → Kolwezi 09:35/10:00 → Kinshasa 12:15,
 * ATR (Sunday 20 Dec); ET86 Lubumbashi 08:30 → Kananga 10:50, ATR, and ET77 Kananga 17:30 →
 * Kinshasa 18:00 (Thursday 17 Dec).
 */
import type { Weekday } from "../../lib/generated/prisma/client";
import type { Timetable } from "../../lib/timetable";

const DAILY: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const rows: [string, string, string, string, string][] = [
  ["ET60", "FIH", "FBM", "08:00", "11:30"],
  ["ET62", "FIH", "FBM", "15:00", "18:30"],
  ["ET61", "FBM", "FIH", "12:30", "14:00"],
  ["ET63", "FBM", "FIH", "19:30", "21:00"],
];

export const aircongo20261215: Timetable = {
  airline: "4H",
  label: "Air Congo, réservation en ligne du 15 déc. 2026",
  sourceUrl: "https://www.air-congo.com/",
  validFrom: "2026-12-15",
  readOn: "2026-12-15",
  legs: rows.map(([flight, from, to, dep, arr]) => ({ days: DAILY, flight, from, to, dep, arr, aircraft: "Boeing 737-800" })),
};
