import { db } from "./db.ts";


const farms = [
    [1, "Accra Farm", "coastal_savannah", "sandy_loam", 5.60, -0.19],
    [2, "Kumasi Farm", "forest", "sandy_loam", 6.69, -1.62],
    [3, "Sunyani Farm", "transition", "sandy_loam", 7.34, -2.33],
    [4, "Tamale Farm", "guinea_sudan_savannah", "sandy_loam", 9.40, -0.84],
    [5, "Legon Farm", "coastal_savannah", "sandy_loam", 5.635, -0.185]
];

for (const farm of farms) {
    await db.execute({
        sql: "INSERT OR IGNORE INTO farms (id, name, zone, soil_type, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)",
        args: farm,
    });
}


const crops = [
    [1, "maize", 5.0, 7.0],
    [2, "cowpea", 5.5, 6.5]
];

for (const crop of crops) {
    await db.execute({
        sql: "INSERT OR IGNORE INTO crops (id, name, ph_min, ph_max) VALUES (?, ?, ?, ?)",
        args: crop,
    });
}


const cropStages = [
    [1, 1, "germinating", 0, 28, 32, null, null, 50],
    [2, 1, "growing", 8, 30, 34, 38, null, 50],
    [3, 1, "flowering", 50, 30, 30, 35, 38, 50],
    [4, 2, "germinating", 0, 25, 30, null, null, 55],
    [5, 2, "growing", 7, 20, 30, 37, null, 55],
    [6, 2, "flowering", 40, 20, 30, 35, null, 55],
];

for (const cropStage of cropStages) {
    await db.execute({
        sql: `INSERT OR IGNORE INTO crop_stages (id, crop_id, stage, start_day, temp_best_min, temp_best_max, temp_warn, temp_serious, irrigate_below_percent)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: cropStage,
    });
}


const cropSoils = [
    [1, 1, "sandy_loam", "good", "FAO: maize grows best on well-drained sandy loam"],
    [2, 1, "loam", "good", "MoFA recommends well-drained loam"],
    [3, 1, "sandy", "poor", "MoFA says to avoid sandy soil"],
    [4, 1, "clay", "careful", "FAO: heavy clay suits maize less, and it can get waterlogged"],
    [5, 2, "sandy_loam", "good", "CSIR-SARI: cowpea does best in well-drained sandy loam"],
    [6, 2, "loam", "good", "Loam is close to sandy loam, which suits cowpea"],
    [7, 2, "sandy", "careful", "Very sandy soil holds little water"],
    [8, 2, "clay", "poor", "Clay soil can get waterlogged"]
];

for (const cropSoil of cropSoils) {
    await db.execute({
        sql: "INSERT OR IGNORE INTO crop_soils (id, crop_id, soil_type, rating, reason) VALUES (?, ?, ?, ?, ?)",
        args: cropSoil,
    });
}


const plantingWindows = [
    [1, 1, "forest", "major", "03-01", "04-30"],
    [2, 1, "transition", "major", "03-15", "04-30"],
    [3, 1, "coastal_savannah", "major", "03-25", "04-30"],
    [4, 1, "guinea_sudan_savannah", "major", "05-25", "07-10"],
    [5, 1, "forest", "minor", "07-15", "09-10"],
    [6, 1, "transition", "minor", "07-15", "09-10"],
    [7, 1, "coastal_savannah", "minor", "07-15", "08-15"],

    [8, 2, "forest", "major", "04-01", "04-30"],
    [9, 2, "transition", "major", "04-01", "04-30"],
    [10, 2, "coastal_savannah", "major", "04-01", "04-30"],
    [11, 2, "guinea_sudan_savannah", "major", "07-15", "08-07"],
    [12, 2, "forest", "minor", "09-01", "09-30"],
    [13, 2, "transition", "minor", "09-01", "09-30"],
    [14, 2, "coastal_savannah", "minor", "09-01", "09-30"]
];

for (const plantingWindow of plantingWindows) {
    await db.execute({
        sql: `INSERT OR IGNORE INTO planting_windows (id, crop_id, zone, season, start_date, end_date)
        VALUES (?, ?, ?, ?, ?, ?)`,
        args: plantingWindow,
    });
}


function daysAgo(days: number) {
    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const date = new Date(Date.now() - days * millisecondsPerDay);
    return date.toISOString().slice(0, 10);
}

let patchId = 1;

for (const farm of farms) {
    for (const crop of crops) {
        await db.execute({
            sql: "INSERT OR IGNORE INTO patches (id, farm_id, crop_id) VALUES (?, ?, ?)",
            args: [patchId, farm[0], crop[0]],
        });

        let plantedOn = crop[0] === 1 ? daysAgo(55) : daysAgo(20);

        await db.execute({
            sql: "INSERT OR IGNORE INTO plantings (id, patch_id, planted_on) VALUES (?, ?, ?)",
            args: [patchId, patchId, plantedOn],
        });

        for (let n = 1; n <= 48; n++) {
            const number = String(n).padStart(2, "0");
            const id = `farm${farm[0]}-${crop[1]}-${number}`;

            await db.execute({
                sql: "INSERT OR IGNORE INTO nodes (id, patch_id) VALUES (?, ?)",
                args: [id, patchId],
            });
        }

        patchId++;
    }
}


console.log("Seeded");