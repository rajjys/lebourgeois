/**
 * Air Congo's domestic schedule, read on 2026-12-15 from the online booking that air-congo.com's
 * "Réserver un vol" opens (Ethiopian's booking site; Air Congo sells its flights under ET numbers,
 * aircraft "/AIR CONGO S.A."). Air Congo's own "Horaire des vols" page only links a PDF from
 * April 2025, which is out of date.
 *
 * How it was read (owner, 2026-12-15: a small, slow set of checks on popular routes): one search per
 * direction for Friday 18 Dec and one for Friday 8 Jan (53 searches in all). Each shows that day's flights and, for the
 * three days before and after, the cheapest itinerary per day, with flight numbers, local times,
 * intermediate stops and aircraft. A day is entered here when an Air Congo flight shows on it; the
 * weekdays repeat over the window. Kinshasa ↔ Lubumbashi was also read day by day on 17 and 18 Dec.
 *
 * December and January showed the same week on every route read. Every leg's block time was checked
 * against the time zones (Kinshasa, Mbandaka UTC+1; the others UTC+2); out and back match on each
 * route except ET67 Mbuji-Mayi → Kinshasa, 1h20 on Monday and Friday against 1h40 on Wednesday and
 * 1h45 the other way. Kept as the booking shows it.
 *
 * Left out:
 * - ET82 Kinshasa 18:00 → Lubumbashi 21:30 (seen Saturday 9 Jan) and ET83 Lubumbashi 08:00 →
 *   Kinshasa 09:30 (Sunday 10 and Wednesday 13 Jan): seen in January only, days not clear.
 * - Days a route showed nothing may still have a flight that was sold out or not the cheapest.
 * - Kisangani ↔ Kindu and Kananga ↔ Kalemie: no Air Congo flight in either week, only connections
 *   through Kinshasa or Lubumbashi. Kinshasa ↔ Muanda was not read.
 * - ET87 Kananga → Lubumbashi was seen on Tuesday 5 and Thursday 7 Jan only; entered on Tuesdays and
 *   Thursdays from 15 Dec as the return of ET86.
 */
import type { Weekday } from "../../lib/generated/prisma/client";
import type { Timetable } from "../../lib/timetable";

const DAILY: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const WEEKDAYS: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI"];
const WEEKEND: Weekday[] = ["SAT", "SUN"];
const B738 = "Boeing 737-800";
const ATR = "ATR";

// [days, flight, from, to, departure, arrival, aircraft]; a flight number with several rows on a day is one flight with stops.
const rows: [Weekday[], string, string, string, string, string, string][] = [
  // Kinshasa ↔ Lubumbashi
  [DAILY, "ET60", "FIH", "FBM", "08:00", "11:30", B738],
  [DAILY, "ET62", "FIH", "FBM", "15:00", "18:30", B738],
  [DAILY, "ET61", "FBM", "FIH", "12:30", "14:00", B738],
  [DAILY, "ET63", "FBM", "FIH", "19:30", "21:00", B738],

  // Kinshasa → Mbuji-Mayi → Lubumbashi, and back
  [["MON", "WED", "FRI"], "ET66", "FIH", "MJM", "09:00", "11:45", B738],
  [["MON", "FRI"], "ET66", "MJM", "FBM", "12:30", "13:55", B738], // Wednesday: back to Kinshasa as ET67
  [["MON", "FRI"], "ET67", "FBM", "MJM", "14:40", "16:00", B738],
  [["MON", "FRI"], "ET67", "MJM", "FIH", "16:40", "17:00", B738],
  [["WED"], "ET67", "MJM", "FIH", "12:30", "13:10", B738],

  // Kinshasa ↔ Kisangani
  [WEEKDAYS, "ET70", "FIH", "FKI", "10:30", "13:30", B738],
  [WEEKEND, "ET70", "FIH", "FKI", "14:00", "17:00", B738],
  [WEEKDAYS, "ET71", "FKI", "FIH", "14:30", "15:30", B738],
  [WEEKEND, "ET71", "FKI", "FIH", "18:00", "19:00", B738],

  // Kinshasa ↔ Kindu
  [["SUN"], "ET78", "FIH", "KND", "10:30", "13:30", B738],
  [["SUN"], "ET79", "KND", "FIH", "14:30", "15:30", B738],

  // Kinshasa ↔ Kananga; Lubumbashi → Kananga
  [["TUE", "THU"], "ET76", "FIH", "KGA", "14:00", "16:30", B738],
  [["SUN"], "ET76", "FIH", "KGA", "09:00", "11:30", B738],
  [["TUE", "THU"], "ET77", "KGA", "FIH", "17:30", "18:00", B738],
  [["SUN"], "ET77", "KGA", "FIH", "12:30", "13:00", B738],
  [["TUE", "THU"], "ET86", "FBM", "KGA", "08:30", "10:50", ATR],
  [["TUE", "THU"], "ET87", "KGA", "FBM", "11:15", "13:35", ATR],

  // Kinshasa ↔ Gemena
  [["TUE", "THU", "SAT"], "ET72", "FIH", "GMA", "09:00", "10:50", B738],
  [["TUE", "THU", "SAT"], "ET73", "GMA", "FIH", "11:30", "13:20", B738],

  // Kinshasa ↔ Mbandaka
  [["WED"], "ET80", "FIH", "MDK", "14:00", "15:20", B738],
  [["SAT"], "ET80", "FIH", "MDK", "10:30", "11:50", B738],
  [["WED"], "ET81", "MDK", "FIH", "16:00", "17:20", B738],
  [["SAT"], "ET81", "MDK", "FIH", "13:00", "14:20", B738],

  // Kolwezi: Lubumbashi → Kolwezi → Kinshasa and back (Sunday); Lubumbashi ↔ Kolwezi (Tuesday)
  [["SUN"], "ET68", "FBM", "KWZ", "08:30", "09:35", ATR],
  [["SUN"], "ET68", "KWZ", "FIH", "10:00", "12:15", ATR],
  [["SUN"], "ET69", "FIH", "KWZ", "12:45", "17:00", ATR],
  [["SUN"], "ET69", "KWZ", "FBM", "17:25", "18:30", ATR],
  [["TUE"], "ET90", "FBM", "KWZ", "14:00", "15:05", ATR],
  [["TUE"], "ET91", "KWZ", "FBM", "15:30", "16:35", ATR],

  // Kalemie: Lubumbashi ↔ Kalemie, Kalemie → Kinshasa (Friday), Kinshasa → Kalemie → Lubumbashi (Saturday)
  [["MON", "WED", "FRI"], "ET84", "FBM", "FMI", "08:30", "10:30", ATR],
  [["FRI"], "ET84", "FMI", "FIH", "11:00", "13:30", ATR],
  [["MON", "WED"], "ET85", "FMI", "FBM", "11:00", "13:00", ATR],
  [["SAT"], "ET85", "FIH", "FMI", "10:00", "14:30", ATR],
  [["SAT"], "ET85", "FMI", "FBM", "15:00", "17:00", ATR],
];

export const aircongo20261215: Timetable = {
  airline: "4H",
  label: "Air Congo, réservation en ligne du 15 déc. 2026",
  sourceUrl: "https://www.air-congo.com/",
  validFrom: "2026-12-15",
  readOn: "2026-12-15",
  legs: rows.map(([days, flight, from, to, dep, arr, aircraft]) => ({ days, flight, from, to, dep, arr, aircraft })),
};
