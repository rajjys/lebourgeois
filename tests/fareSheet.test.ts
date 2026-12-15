/** Fare sheets (C-13): the reviewer's note and the "already recorded" check that lets the script run twice. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { alreadyRecorded, sheetNote, type SheetFare } from "../lib/fareSheet";

const fare: SheetFare = { from: "FIH", to: "FKI", amount: 220.4, travelDate: "2026-12-19", flightNumber: "ET70", dates: 13, highest: 240.1 };
const sheet = { sourceUrl: "https://www.air-congo.com/", readOn: "2026-12-15" };
const stored = {
  amount: "220.4", // Prisma returns a Decimal; compared by value
  travelDate: new Date("2026-12-19T00:00:00Z"),
  flightNumber: "ET70",
  sourceUrl: "https://www.air-congo.com/",
  observedAt: new Date("2026-12-15T00:00:00Z"),
};

describe("fare sheets", () => {
  test("the note says what was compared, in whole dollars", () => {
    assert.equal(sheetNote(fare), "Le plus bas de 13 dates de voyage (220–240 $), aller simple, taxes comprises");
    assert.equal(sheetNote({ ...fare, dates: 1, highest: 220.4 }), "Aller simple, taxes comprises");
  });

  test("a price from the same sheet is recognised", () => {
    assert.equal(alreadyRecorded([stored], fare, sheet), true);
  });

  test("any difference makes it a new price", () => {
    assert.equal(alreadyRecorded([], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, amount: "230.8" }], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, travelDate: new Date("2026-12-20T00:00:00Z") }], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, flightNumber: null }], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, sourceUrl: null }], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, observedAt: new Date("2026-12-16T00:00:00Z") }], fare, sheet), false);
    assert.equal(alreadyRecorded([{ ...stored, travelDate: null }], fare, sheet), false);
  });
});
