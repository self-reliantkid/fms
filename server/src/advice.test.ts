import { test } from "node:test";
import assert from "node:assert/strict";
import { getAdvice, type Stage } from "./advice.ts";


const flowering: Stage = { stage: "flowering", start_day: 50, irrigate_below_percent: 50, temp_warn: 35, temp_serious: 38 };
const germination: Stage = { stage: "germination", start_day: 0, irrigate_below_percent: 50, temp_warn: null, temp_serious: null };


test("dry soil says irrigate", () => {
    assert.deepEqual(getAdvice(flowering, 30, 31).map((a) => a.title), ["Irrigate today"]);
}); 

test("dry soil and 36 degC", () => {
    assert.deepEqual(getAdvice(flowering, 30, 36).map((a) => a.title), ["Irrigate today", "Hot day, keep the soil moist"]);
});

test("39 degC with moist soil", () => {
    assert.deepEqual(getAdvice(flowering, 70, 39).map((a) => a.title), ["Dangerous heat"]);
});

test("germination at 31 degC", () => {
    assert.deepEqual(getAdvice(germination, 70, 31).map((a) => a.title), []);
});