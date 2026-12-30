import { test } from "node:test";
import assert from "node:assert/strict";
import { isOpen, type PlantingWindow } from "./planting.ts";

const major: PlantingWindow = { season: "major", start_date: "03-25", end_date: "04-30" };

test("open in the middle of the window", () => {
    assert.equal(isOpen(major, "04-10"), true);
});

test("the day before the window", () => {
    assert.equal(isOpen(major, "03-24"), false);
});

test("first day of the window", () => {
    assert.equal(isOpen(major, "03-25"), true);
});

test("last day of the window", () => {
    assert.equal(isOpen(major, "04-30"), true);
});

test("the day after the end of the window", () => {
    assert.equal(isOpen(major, "05-01"), false);
});