import express from "express";
import { readingSchema } from "./reading.ts";
import { db } from "./db.ts";
import { daysSince, findStage, getAdvice, sensorAdvice, type Stage } from "./advice.ts";
import { farmSchema } from "./farm.ts";
import { checkPh, checkSeason, checkSoilType, getAnswer, nextWindow, type SoilRating, type PlantingWindow } from "./planting.ts";


const app = express();
app.use(express.json());



app.get("/", (req, res) => {
    res.send("FMS is running");
});



app.get("/farms/:id", async (req, res) => {
    const farms = await db.execute({
        sql: `SELECT farms.id, farms.name, farms.zone, farms.soil_type,
        (SELECT MAX(time_measured) FROM readings 
        JOIN nodes ON nodes.id = readings.node_id JOIN patches on patches.id = nodes.patch_id
        WHERE patches.farm_id = farms.id) AS last_reading
        FROM farms WHERE farms.id = ?`,
        args: [req.params.id],
    });

    if (farms.rows.length === 0) {
        res.status(404).json({ error: "farm not found" });
        return;
    }

    const plantings = await db.execute({
        sql: `SELECT crops.name AS crop, plantings.planted_on FROM plantings
        JOIN patches ON patches.id = plantings.patch_id JOIN crops ON crops.id = patches.crop_id
        WHERE patches.farm_id = ? ORDER BY crops.id`,
        args: [req.params.id],
    });

    res.json({ ...farms.rows[0], plantings: plantings.rows });
});



app.put("/farms/:id", async (req, res) => {
    const result = farmSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({ error: result.error.issues });
        return;
    }

    const updated = await db.execute({
        sql: "UPDATE farms SET name = ?, zone = ?, soil_type = ? WHERE id = ?",
        args: [result.data.name, result.data.zone, result.data.soil_type, req.params.id],
    });

    if (updated.rowsAffected === 0) {
        res.status(404).json({ error: "farm not found" });
        return;
    }

    res.json({ message: "saved" })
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

    const quiet = sensorAdvice(String(reading.time_measured));
    const advice = quiet !== null
        ? [quiet]
        : getAdvice(stage, Number(reading.soil_moisture_percent), Number(reading.air_temp_c));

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



app.get("/farms/:id/planting", async (req, res) => {
    const farms = await db.execute({
        sql: "SELECT zone, soil_type FROM farms WHERE id = ?",
        args: [req.params.id],
    });

    if (farms.rows.length === 0) {
        res.status(404).json({ error: "farm not found" });
        return;
    }

    const farm = farms.rows[0];


    const windows = await db.execute({
        sql: "SELECT season, start_date, end_date FROM planting_windows WHERE crop_id = ? AND zone = ?",
        args: [1, String(farm.zone)],
    });

    const today = new Date().toISOString().slice(5, 10);
    const windowList = windows.rows as unknown as PlantingWindow[];
    const season = checkSeason(windowList, today);


    const soils = await db.execute({
        sql: "SELECT rating, reason FROM crop_soils WHERE crop_id = ? AND soil_type = ?",
        args: [1, String(farm.soil_type)],
    });

    const soilType = checkSoilType(soils.rows[0] as unknown as SoilRating | undefined);


    const crops = await db.execute({
        sql: "SELECT name, ph_min, ph_max FROM crops WHERE id = ?",
        args: [1],
    });

    const crop = crops.rows[0];

    const phResult = await db.execute({
        sql: `SELECT AVG(readings.soil_ph) AS average FROM readings 
        JOIN nodes ON nodes.id = readings.node_id JOIN patches ON patches.id = nodes.patch_id
        WHERE patches.farm_id = ? AND patches.crop_id = ?`,
        args: [req.params.id, 1],
    });

    const average = phResult.rows[0].average;
    const ph = average === null ? null : Number(average);
    const phCheck = checkPh(ph, Number(crop.ph_min), Number(crop.ph_max));

    const answer = getAnswer(season, soilType, phCheck, nextWindow(windowList, today));
    res.json({ crop: crop.name, answer, checks: [season, soilType, phCheck] });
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
        sql: `INSERT INTO readings (node_id, time_measured, soil_moisture_percent, soil_ph)
        VALUES (:node, :time_measured, :soil_moisture_percent, :soil_ph)
        ON CONFLICT (node_id) DO UPDATE SET
        time_measured = excluded.time_measured, soil_moisture_percent = excluded.soil_moisture_percent, soil_ph = excluded.soil_ph
        WHERE excluded.time_measured > readings.time_measured`,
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