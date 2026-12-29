import express from "express";
import { readingSchema } from "./reading.ts";
import { db } from "./db.ts";
import { daysSince, findStage, getAdvice, type Stage } from "./advice.ts";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("FMS is running");
});


app.get("/farms/:id/advice", async (req, res) => {
    const plantings = await db.execute({
        sql: `SELECT plantings.*, farms.name AS farm_name, crops.name AS crop_name
        FROM plantings
        JOIN farms ON farms.id = plantings.farm_id
        JOIN crops ON crops.id = plantings.crop_id
        WHERE plantings.farm_id = ?`,
        args: [req.params.id],
    });

    if (plantings.rows.length === 0) {
        res.status(404).json({ error: "nothing planted" });
        return;
    }

    const planting = plantings.rows[0];

    const cropStages = await db.execute({
        sql: "SELECT * FROM crop_stages WHERE crop_id = ? ORDER BY start_day",
        args: [Number(planting.crop_id)],
    });

    const newestReadings = await db.execute({
        sql: `SELECT readings.* FROM readings
        JOIN nodes ON nodes.id = readings.node_id
        WHERE nodes.farm_id = ?
        ORDER BY time_measured DESC
        LIMIT 1`,
        args: [req.params.id],
    });

    if (newestReadings.rows.length === 0) {
        res.status(404).json({ error: "no readings yet" });
        return;
    }

    const reading = newestReadings.rows[0];
    const days = daysSince(String(planting.planted_on));
    const stage = findStage(cropStages.rows as unknown as Stage[], days);

    if (stage === undefined) {
        res.status(404).json({ error: "no stage found" });
        return;
    }

    const advice = getAdvice(stage, Number(reading.soil_moisture_percent), Number(reading.air_temp_c));

    res.json({
        farm: planting.farm_name,
        crop: planting.crop_name,
        stage: stage.stage,
        days,
        irrigate_below_percent: stage.irrigate_below_percent,
        advice,
        reading,
    });
});


app.post("/readings", async (req, res) => {
    const result = readingSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({ error: result.error.issues });
        return;
    }

    const node = await db.execute({
        sql: "SELECT id FROM nodes WHERE id = ?",
        args: [result.data.node],
    });

    if (node.rows.length === 0) {
        res.status(404).json({ error: "unknown node" });
        return;
    }

    await db.execute({
        sql: `INSERT INTO readings (id, node_id, time_measured, soil_moisture_percent, air_temp_c, humidity_percent, light_lux, soil_ph)
        VALUES (:id, :node, :time_measured, :soil_moisture_percent, :air_temp_c, :humidity_percent, :light_lux, :soil_ph)
        ON CONFLICT (id) DO NOTHING`,
        args: result.data,
    });
    res.json({ message: "got it" });
});

app.get("/readings", async (req, res) => {
    const result = await db.execute("SELECT * FROM readings");
    res.json(result.rows);
});

app.listen(3001, () => {
    console.log("Listening on http://localhost:3001");
});