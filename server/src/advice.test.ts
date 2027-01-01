import { test } from "node:test";
import assert from "node:assert/strict";
import { getAdvice, median, sensorAdvice, mostUrgent, type Stage } from "./advice.ts";


const flowering: Stage = { stage: "flowering", start_day: 50, irrigate_below_percent: 50, temp_warn: 35, temp_serious: 38 };
const germination: Stage = { stage: "germination", start_day: 0, irrigate_below_percent: 50, temp_warn: null, temp_serious: null };


test("dry soil says irrigate", () => {
    assert.deepEqual(getAdvice(flowering, 30, 31).map((a) => a.title), ["Irrigate today"]);
});

test("dry soil and 36 degC", () => {
    assert.deepEqual(getAdvice(flowering, 30, 36).map((a) => a.title), ["Irrigate today", "Keep the soil moist"]);
});

test("39 degC with moist soil", () => {
    assert.deepEqual(getAdvice(flowering, 70, 39).map((a) => a.title), ["Dangerous heat"]);
});

test("germination at 31 degC", () => {
    assert.deepEqual(getAdvice(germination, 70, 31).map((a) => a.title), []);
});



test("median of an empty list", () => {
    assert.equal(median([]), null);
});

test("median of an odd count", () => {
    assert.equal(median([60, 0, 63, 61, 62]), 61);
});

test("median of even count", () => {
    assert.equal(median([10, 73, 56, 60]), 58);
})

test("original list unchanged", () => {
    const values = [10, 73, 56, 60];
    median(values);
    assert.deepEqual(values, [10, 73, 56, 60]);
})


test("no temperature gives only water advice", () => {
    assert.deepEqual(getAdvice(flowering, 30, null).map((a) => a.title), ["Irrigate today"]);
});

test("readings 7 hours old say check your sensor", () => {
    const sevenHoursAgo = new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString();
    assert.equal(sensorAdvice(sevenHoursAgo)?.title, "Check your sensor");
});


test("water comes before a quiet sensor", () => {
    const list = [
        { kind: "sensor" as const, title: "Check your sensor", reason: "" },
        { kind: "water" as const, title: "Irrigate today", reason: "" },
    ];
    assert.equal(mostUrgent(list)?.kind, "water");
});