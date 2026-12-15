/**
 * Prices read from an airline's website, typed in under data/fares/ and recorded by
 * scripts/record-fares.ts (C-13). One price per city pair: the lowest one seen that day.
 * Pure: shared by the script and the tests.
 */

/** One city pair's lowest one-way price, for one adult, taxes included. */
export type SheetFare = {
  from: string; // airport code
  to: string;
  amount: number; // USD
  travelDate: string; // "YYYY-MM-DD", the date the lowest price was for
  flightNumber: string | null;
  /** How many travel dates were compared, and the highest of their lowest prices. */
  dates: number;
  highest: number;
};

export type FareSheet = {
  airline: string; // Airline.code
  label: string; // shown in change summaries
  sourceUrl: string;
  readOn: string; // "YYYY-MM-DD", the day the prices were seen
  fareName: string | null; // as the airline names it: "Economy Flex"
  cabin: string | null;
  fares: SheetFare[];
};

/** The note a reviewer sees: what was compared. "Le plus bas de 7 dates de voyage (220–240 $)". */
export const sheetNote = (f: SheetFare) =>
  f.dates > 1
    ? `Le plus bas de ${f.dates} dates de voyage (${Math.round(f.amount)}–${Math.round(f.highest)} $), aller simple, taxes comprises`
    : "Aller simple, taxes comprises";

/** A price already recorded from this sheet: same pair record, amount, travel date, flight and source. */
export function alreadyRecorded(
  stored: { amount: unknown; travelDate: Date | null; flightNumber: string | null; sourceUrl: string | null; observedAt: Date }[],
  fare: SheetFare,
  sheet: Pick<FareSheet, "sourceUrl" | "readOn">,
) {
  return stored.some(
    (s) =>
      Number(s.amount) === fare.amount &&
      s.travelDate?.toISOString().slice(0, 10) === fare.travelDate &&
      s.flightNumber === fare.flightNumber &&
      s.sourceUrl === sheet.sourceUrl &&
      s.observedAt.toISOString().slice(0, 10) === sheet.readOn,
  );
}
