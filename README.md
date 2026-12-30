# FMS : Farm Monitoring System

FMS tells a small-scale farmer what to do today. Sensor nodes record soil and weather conditions, and the app turns them into one clear piece of advice, such as "Irrigate today", with the reason.
 
It is a rebuild of a SciTech Innovation Challenge 2024 project.
 
> **All sensor data in this project is simulated.** There is no physical device.



## How it works
 
```
Simulator --> Express API --> Zod checks --> SQLite database --> React dashboard
```
 
| Folder | What it is | Built with |
|---|---|---|
| `server/` | API, database and advice rules | TypeScript, Express, Zod, SQLite (libSQL) |
| `simulator/` | Plays a week on a farm: day and night, rain, lost internet and a faulty sensor | TypeScript |
| `dashboard/` | The farmer's app | React, Vite, Tailwind, React Router |
 
Crop rules are stored in the database, not in the code, so a new crop can be added as data.
 
## Run it
 
You need Node.js 24. Use three terminals, starting each from the project's main folder.
 
**1. Server**
 
```bash
cd server
npm install
node src/seed.ts
npm run dev
```
 
**2. Simulator** (runs once, then stops)
 
```bash
cd simulator
npm install
node src/run.ts
```
 
**3. Dashboard**
 
```bash
cd dashboard
npm install
npm run dev
```
 
Then open http://localhost:5173.
 
To run the tests for the advice and planting rules, use `npm test` in `server/`.
 
## Where the crop data comes from
 
- *Guide to Maize Production*, Ministry of Food and Agriculture, Ghana (2020): growth temperatures, soil pH and planting seasons
- FAO Crop Information, Maize: when to irrigate
- Published studies on heat stress in maize: limits during flowering
 
The start of flowering, and the simulator's drying and rain rates, are my own estimates. The guide gives some planting dates in words, such as "early" or "mid", so the exact days are my own reading.
 
## What's next

- Pump control
- A virtual ESP32 node in Wokwi
- More Ghanaian crops
