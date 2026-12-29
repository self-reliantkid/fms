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

console.log("Seeded");