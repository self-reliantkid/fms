import express from "express";
import { readingSchema } from "./reading.ts";
import { db } from "./db.ts";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("FMS is running");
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