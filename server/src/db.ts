import { createClient } from "@libsql/client";

export const db = createClient({ url: "file:fms.db" });


await db.execute(`
  CREATE TABLE IF NOT EXISTS farms (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    zone TEXT NOT NULL,
    soil_type TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS crops (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    ph_min REAL NOT NULL,
    ph_max REAL NOT NULL
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS crop_stages (
    id INTEGER PRIMARY KEY,
    crop_id INTEGER NOT NULL REFERENCES crops (id),
    stage TEXT NOT NULL,
    start_day INTEGER NOT NULL,
    temp_best_min REAL NOT NULL,
    temp_best_max REAL NOT NULL,
    temp_warn REAL,
    temp_serious REAL,
    irrigate_below_percent REAL NOT NULL
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS crop_soils (
    id INTEGER PRIMARY KEY,
    crop_id INTEGER NOT NULL REFERENCES crops (id),
    soil_type TEXT NOT NULL,
    rating TEXT NOT NULL,
    reason TEXT NOT NULL,

    UNIQUE (crop_id, soil_type)
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS planting_windows (
    id INTEGER PRIMARY KEY,
    crop_id INTEGER NOT NULL REFERENCES crops (id),
    zone TEXT NOT NULL,
    season TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL
  ) STRICT  
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS patches (
    id INTEGER PRIMARY KEY,
    farm_id INTEGER NOT NULL REFERENCES farms (id),
    crop_id INTEGER NOT NULL REFERENCES crops (id)
  ) STRICT  
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS plantings (
    id INTEGER PRIMARY KEY,
    patch_id INTEGER NOT NULL REFERENCES patches (id),
    planted_on TEXT NOT NULL
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY NOT NULL,
    patch_id INTEGER NOT NULL REFERENCES patches (id)
  ) STRICT
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS readings (
    node_id TEXT PRIMARY KEY NOT NULL REFERENCES nodes (id),
    time_measured TEXT NOT NULL,
    soil_moisture_percent REAL NOT NULL,
    soil_ph REAL NOT NULL
  ) STRICT  
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS patch_history (
    id INTEGER PRIMARY KEY,
    patch_id INTEGER NOT NULL REFERENCES patches (id),
    time_measured TEXT NOT NULL,
    soil_moisture_percent REAL NOT NULL,

    UNIQUE (patch_id, time_measured)
  ) STRICT  
`);


await db.execute(`
  CREATE TABLE IF NOT EXISTS weather (
    id INTEGER PRIMARY KEY,
    farm_id INTEGER NOT NULL REFERENCES farms (id),
    time_measured TEXT NOT NULL,
    air_temp_c REAL NOT NULL,
    humidity_percent REAL NOT NULL,
    solar_wm2 REAL NOT NULL,
    rain_mm REAL NOT NULL,

    UNIQUE (farm_id, time_measured)
  ) STRICT  
`);