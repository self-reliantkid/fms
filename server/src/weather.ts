import { db } from "./db.ts";


export type Hourly = {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    shortwave_radiation: number[];
    precipitation: number[];
};



export function toRows(hourly: Hourly) {
    return hourly.time.map((time, i) => ({
        time_measured: time + ":00Z",
        air_temp_c: hourly.temperature_2m[i],
        humidity_percent: hourly.relative_humidity_2m[i],
        solar_wm2: hourly.shortwave_radiation[i],
        rain_mm: hourly.precipitation[i],
    }));
}



export async function saveWeather(farmId: number, rows: ReturnType<typeof toRows>) {
    for (const row of rows) {
        await db.execute({
            sql: `INSERT INTO weather (farm_id, time_measured, air_temp_c, humidity_percent, solar_wm2, rain_mm)
            VALUES (:farm_id, :time_measured, :air_temp_c, :humidity_percent, :solar_wm2, :rain_mm)
            ON CONFLICT (farm_id, time_measured) DO UPDATE SET
            air_temp_c = excluded.air_temp_c, humidity_percent = excluded.humidity_percent, solar_wm2 = excluded.solar_wm2, rain_mm = excluded.rain_mm`,
            args: { farm_id: farmId, ...row },
        });
    }
}



export async function fetchWeather(latitude: number, longitude: number) {
    const address = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relative_humidity_2m,shortwave_radiation,precipitation&forecast_days=3`;
    const response = await fetch(address);

    if (!response.ok) {
        throw new Error(`Open-Meteo replied ${response.status}`);
    }

    const data = (await response.json()) as { hourly: Hourly };
    return toRows(data.hourly);
}



export async function updateWeather() {
    const farms = await db.execute("SELECT id, latitude, longitude FROM farms");

    for (const farm of farms.rows) {
        try {
            const rows = await fetchWeather(Number(farm.latitude), Number(farm.longitude));
            await saveWeather(Number(farm.id), rows);
        } catch (error) {
            console.log(`Weather failed for farm ${farm.id}`, error);
        }
    }

    console.log("Weather update finished");
}