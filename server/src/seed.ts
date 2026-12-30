import { db } from "./db.ts";


await db.execute({
    sql: `INSERT OR IGNORE INTO farms (id, name, zone, soil_type)
    VALUES (?, ?, ?, ?)`,
    args: [1, "My Farm", "coastal_savannah", "loam"]
});


await db.execute({
    sql: `INSERT OR IGNORE INTO nodes (id, farm_id) 
    VALUES (?, ?)`,
    args: ["node-01", 1],
});


await db.execute({
    sql: `INSERT OR IGNORE INTO crops (id, name, ph_min, ph_max)
    VALUES (?, ?, ?, ?)`,
    args: [1, "maize", 5.0, 7.0],
});


await db.execute({
    sql: `INSERT OR IGNORE INTO crop_stages (id, crop_id, stage, start_day, temp_best_min, temp_best_max, temp_warn, temp_serious, irrigate_below_percent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [1, 1, "germinating", 0, 28, 32, null, null, 50],
});


await db.execute({
    sql: `INSERT OR IGNORE INTO crop_stages (id, crop_id, stage, start_day, temp_best_min, temp_best_max, temp_warn, temp_serious, irrigate_below_percent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [2, 1, "growing", 8, 30, 34, 38, null, 50],
});


await db.execute({
    sql: `INSERT OR IGNORE INTO crop_stages (id, crop_id, stage, start_day, temp_best_min, temp_best_max, temp_warn, temp_serious, irrigate_below_percent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [3, 1, "flowering", 50, 30, 30, 35, 38, 50],
});


await db.execute({
    sql: `INSERT OR IGNORE INTO plantings (id, farm_id, crop_id, planted_on)
    VALUES (?, ?, ?, ?)`,
    args: [1, 1, 1, "2026-11-04"],
});


const windows = [
    [1, 1, "forest", "major", "03-01", "04-30"],
    [2, 1, "transition", "major", "03-15", "04-30"],
    [3, 1, "coastal_savannah", "major", "03-25", "04-30"],
    [4, 1, "guinea_sudan_savannah", "major", "05-25", "07-10"],
    [5, 1, "forest", "minor", "07-15", "09-10"],
    [6, 1, "transition", "minor", "07-15", "09-10"],
    [7, 1, "coastal_savannah", "minor", "07-15", "08-15"],
];

for (const row of windows) {
    await db.execute({
        sql: `INSERT OR IGNORE INTO planting_windows (id, crop_id, zone, season, start_date, end_date)
        VALUES (?, ?, ?, ?, ?, ?)`,
        args: row,
    });
}


const stages = await db.execute("SELECT stage, start_day, temp_warn FROM crop_stages");
console.log(stages.rows);
console.log("Seeded");