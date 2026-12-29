import { airTempAt, drySoil, humidityAt, lightAt, rainfall } from "./farm.ts";

const HOUR = 60 * 60 * 1000;
const now = Math.floor(Date.now() / HOUR);
let moisture = 80;

const pending: object[] = [];

async function send(reading: object): Promise<boolean> {
    try {
        const response = await fetch("http://localhost:3001/readings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reading),
        });

        if (!response.ok) {
            console.log(response.status);
            console.log(await response.text());

            if (response.status < 500) {
                return true;
            }
            return false;
        }

        return true;
    } catch {
        return false;
    }
}


for (let h = now - 24 * 7; h <= now; h++) {
    const time = new Date(h * HOUR);
    const hour = time.getUTCHours();
    const temp = airTempAt(hour);
    moisture = Math.min(100, drySoil(moisture, temp) + rainfall());
    const humidity = humidityAt(temp);
    const light = lightAt(hour);

    const hoursSoFar = h - (now - 24 * 7);
    const online = hoursSoFar < 60 || hoursSoFar >= 72;

    const reading = {
        id: `node-01-${String(h).padStart(7, "0")}`,
        node: "node-01",
        time_measured: time.toISOString(),
        soil_moisture_percent: moisture,
        air_temp_c: hoursSoFar === 100 ? 900 : temp,
        humidity_percent: humidity,
        light_lux: light,
        soil_ph: 6.2
    };

    pending.push(reading);

    if (!online) {
        console.log(pending.length);
    } else {
        while (pending.length > 0) {
            const ok = await send(pending[0]);
            if (!ok) {
                break;
            }
            pending.shift();
        }
    }
}