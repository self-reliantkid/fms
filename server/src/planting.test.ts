import { test } from "node:test";
import assert from "node:assert/strict";
import { isOpen, nextWindow, checkSoilType, checkPh, checkSeason, formatDay, getAnswer, type PlantingWindow } from "./planting.ts";


const major: PlantingWindow = { season: "major", start_date: "03-25", end_date: "04-30" };
const minor: PlantingWindow = { season: "minor", start_date: "07-15", end_date: "08-15" };
const windows = [major, minor];
const goodPh = checkPh(6, 5, 7);
const loam = { rating: "good", reason: "Loam suits maize." } as const;
const sandy = { rating: "poor", reason: "Avoid sandy soil." } as const;
const clay = { rating: "careful", reason: "Clay can get waterlogged." } as const;



test("date displays right format", () => {
    assert.equal(formatDay("03-01"), "1 March");
});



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



test("in May the minor season is next", () => {
    assert.equal(nextWindow([major, minor], "05-20")?.season, "minor");
});

test("in December the major season is next", () => {
    assert.equal(nextWindow([major, minor], "12-29")?.season, "major")
});

test("in January the major season is next", () => {
    assert.equal(nextWindow([major, minor], "01-10")?.season, "major")
});



test("open season", () => {
    assert.equal(checkSeason([major, minor], "04-10").result, "good");
});

test("next season", () => {
    assert.equal(checkSeason([major, minor], "12-29").detail, "The next season starts on 25 March.");
});

test("season with empty list", () => {
    assert.equal(checkSeason([], "12-29").result, "unknown");
});



test("loam is good for maize", () => {
    assert.equal(checkSoilType(loam).result, "good");
});

test("sand is bad for maize", () => {
    assert.equal(checkSoilType(sandy).result, "poor");
});

test("clay needs care for maize", () => {
    assert.equal(checkSoilType(clay).result, "careful");
});

test("clay is Soil type", () => {
    assert.equal(checkSoilType(clay).name, "Soil type");
});



test("pH is null is unknown", () => {
    assert.equal(checkPh(null, 5, 7).result, "unknown");
});

test("pH below min is poor", () => {
    assert.equal(checkPh(4.5, 5, 7).result, "poor");
});

test("pH exactly at min is good", () => {
    assert.equal(checkPh(5, 5, 7).result, "good");
});

test("pH exactly at max is good", () => {
    assert.equal(checkPh(7, 5, 7).result, "good");
});

test("pH above max is poor", () => {
    assert.equal(checkPh(7.1, 5, 7).result, "poor");
});



test("poor soil wins over a good season", () => {
    const answer = getAnswer(checkSeason(windows, "04-10"), checkSoilType(sandy), goodPh, nextWindow(windows, "04-10"));
    assert.equal(answer.kind, "struggle");
});

test("good soil and good season", () => {
    const answer = getAnswer(checkSeason(windows, "04-10"), checkSoilType(loam), goodPh, nextWindow(windows, "04-10"));
    assert.equal(answer.kind, "plant");
});

test("good soil, wait for next window", () => {
    const answer = getAnswer(checkSeason(windows, "12-29"), checkSoilType(loam), goodPh, nextWindow(windows, "12-29"));
    assert.equal(answer.title, "Wait until 25 March");
});

test("bad pH", () => {
    const answer = getAnswer(checkSeason(windows, "04-10"), checkSoilType(loam), checkPh(4.5, 5, 7), nextWindow(windows, "04-10"));
    assert.equal(answer.kind, "struggle");
});