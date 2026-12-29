import { airTempAt, drySoil, humidityAt, lightAt } from "./farm.ts";

const HOUR = 60 * 60 * 1000;
const now = Math.floor(Date.now() / HOUR);
let moisture = 80;

for (let h = now - 24 * 7; h <= now; h++) {
    const time = new Date(h * HOUR);
    const hour = time.getUTCHours();
    const temp = airTempAt(hour);
    moisture = drySoil(moisture, temp);
    const humidity = humidityAt(temp);
    const light = lightAt(hour);

    const reading = {
        id: `node-01-${String(h).padStart(7, "0")}`,
        node: "node-01",
        time_measured: time.toISOString(),
        soil_moisture_percent: moisture,
        air_temp_c: temp,
        humidity_percent: humidity,
        light_lux: light,
        soil_ph: 6.2
    };

    const response = await fetch("http://localhost:3001/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reading),
    });

    if (!response.ok) {
        console.log(response.status);
        console.log(await response.text());
        break;
    }
}