import express from "express";
import { readingSchema } from "./reading.ts";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("FMS is running");
});

app.post("/readings", (req, res) => {
    const result = readingSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({ error: result.error.issues });
        return;
    }
    console.log(result.data);
    res.json({ message: "got it" });
});

app.listen(3001, () => {
    console.log("Listening on http://localhost:3001");
});