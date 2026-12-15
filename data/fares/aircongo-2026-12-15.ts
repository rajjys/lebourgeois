/**
 * Air Congo prices read on 2026-12-15 from the online booking that air-congo.com's "Réserver un vol"
 * opens (Ethiopian's booking site), in the same searches as data/timetables/aircongo-2026-12-15.ts:
 * one per direction for 18 Dec and one for 8 Jan (Kinshasa ↔ Lubumbashi also 17 Dec and 10 Jan).
 * Each search gives the day's prices and the lowest price on each of the three days either side.
 *
 * One row per city pair: the lowest price seen for a single Air Congo flight on that pair (a flight
 * with a stop under one number counts; a change of flight does not), its travel date and flight.
 * One adult, one way, taxes included, USD. Domestic flights were sold in one fare, "Economy Flex".
 * `dates` is how many travel dates were compared and `highest` the highest of their lowest prices.
 *
 * No price for Kananga → Lubumbashi (ET87 was only seen inside connections).
 */
import type { FareSheet } from "../../lib/fareSheet";

export const aircongoFares20261215: FareSheet = {
  airline: "4H",
  label: "Air Congo, réservation en ligne du 15 déc. 2026",
  sourceUrl: "https://www.air-congo.com/",
  readOn: "2026-12-15",
  fareName: "Economy Flex",
  cabin: "Economy",
  fares: [
    { from: "FBM", to: "FIH", amount: 244.8, travelDate: "2027-01-07", flightNumber: "ET61", dates: 13, highest: 273.8 },
    { from: "FBM", to: "FMI", amount: 229.7, travelDate: "2026-12-21", flightNumber: "ET84", dates: 2, highest: 241.3 },
    { from: "FBM", to: "KGA", amount: 287.7, travelDate: "2026-12-17", flightNumber: "ET86", dates: 1, highest: 287.7 },
    { from: "FBM", to: "KWZ", amount: 129.9, travelDate: "2026-12-20", flightNumber: "ET68", dates: 1, highest: 129.9 },
    { from: "FBM", to: "MJM", amount: 201.8, travelDate: "2026-12-18", flightNumber: "ET67", dates: 2, highest: 201.8 },
    { from: "FIH", to: "FBM", amount: 244.8, travelDate: "2027-01-05", flightNumber: "ET60", dates: 14, highest: 273.8 },
    { from: "FIH", to: "FKI", amount: 220.4, travelDate: "2026-12-19", flightNumber: "ET70", dates: 13, highest: 240.1 },
    { from: "FIH", to: "FMI", amount: 291.2, travelDate: "2026-12-19", flightNumber: "ET85", dates: 2, highest: 299.3 },
    { from: "FIH", to: "GMA", amount: 225, travelDate: "2027-01-05", flightNumber: "ET72", dates: 4, highest: 245.9 },
    { from: "FIH", to: "KGA", amount: 181, travelDate: "2026-12-20", flightNumber: "ET76", dates: 6, highest: 204.2 },
    { from: "FIH", to: "KND", amount: 210, travelDate: "2026-12-20", flightNumber: "ET78", dates: 2, highest: 210 },
    { from: "FIH", to: "KWZ", amount: 341, travelDate: "2027-01-10", flightNumber: "ET69", dates: 2, highest: 352.6 },
    { from: "FIH", to: "MDK", amount: 146.2, travelDate: "2026-12-16", flightNumber: "ET80", dates: 4, highest: 146.2 },
    { from: "FIH", to: "MJM", amount: 206.5, travelDate: "2026-12-18", flightNumber: "ET66", dates: 6, highest: 229.7 },
    { from: "FKI", to: "FIH", amount: 220.4, travelDate: "2026-12-15", flightNumber: "ET71", dates: 14, highest: 230.8 },
    { from: "FMI", to: "FBM", amount: 218.1, travelDate: "2026-12-19", flightNumber: "ET85", dates: 3, highest: 229.7 },
    { from: "FMI", to: "FIH", amount: 299.3, travelDate: "2027-01-08", flightNumber: "ET84", dates: 1, highest: 299.3 },
    { from: "GMA", to: "FIH", amount: 225, travelDate: "2026-12-17", flightNumber: "ET73", dates: 5, highest: 235.5 },
    { from: "KGA", to: "FIH", amount: 181, travelDate: "2026-12-20", flightNumber: "ET77", dates: 6, highest: 192.6 },
    { from: "KND", to: "FIH", amount: 210, travelDate: "2026-12-20", flightNumber: "ET79", dates: 2, highest: 210 },
    { from: "KWZ", to: "FBM", amount: 129.9, travelDate: "2026-12-20", flightNumber: "ET69", dates: 1, highest: 129.9 },
    { from: "KWZ", to: "FIH", amount: 341, travelDate: "2026-12-20", flightNumber: "ET68", dates: 2, highest: 341 },
    { from: "MDK", to: "FIH", amount: 146.2, travelDate: "2026-12-16", flightNumber: "ET81", dates: 4, highest: 146.2 },
    { from: "MJM", to: "FBM", amount: 201.8, travelDate: "2026-12-18", flightNumber: "ET66", dates: 2, highest: 201.8 },
    { from: "MJM", to: "FIH", amount: 206.5, travelDate: "2026-12-18", flightNumber: "ET67", dates: 6, highest: 229.7 },
  ],
};
