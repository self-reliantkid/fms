export type PlantingWindow = {
    season: string;
    start_date: string;
    end_date: string;
};

export type Check = {
    name: string;
    result: "good" | "careful" | "poor" | "unknown";
    detail: string;
};


export function isOpen(window: PlantingWindow, today: string): boolean {
    if (window.start_date <= today && window.end_date >= today) {
        return true;
    }

    return false;
}


export function nextWindow(windows: PlantingWindow[], today: string): PlantingWindow | undefined {
    const sorted = [...windows].sort((a, b) => a.start_date.localeCompare(b.start_date));
    const next = sorted.find((window) => window.start_date > today) ?? sorted[0];
    return next
}


export function checkSoilType(soilType: string): Check {
    if (soilType === "loam") {
        return { name: "Soil type", result: "good", detail: "Loam suits maize well." };
    }

    if (soilType === "sandy") {
        return { name: "Soil type", result: "poor", detail: "Avoid sandy soil for maize." };
    }

    if (soilType === "clay") {
        return { name: "Soil type", result: "careful", detail: "Heavy clay can get waterlogged." };
    }

    return { name: "Soil type", result: "unknown", detail: "Soil type is not known yet." };
}


export function checkPh(ph: number | null, min: number, max: number): Check {
    if (ph === null) {
        return { name: "Soil pH", result: "unknown", detail: "No soil pH readings yet." };
    }

    if (ph < min) {
        return { name: "Soil pH", result: "poor", detail: `Soil pH is ${ph.toFixed(1)}, which is too acidic for maize.` };
    }

    if (ph > max) {
        return { name: "Soil pH", result: "poor", detail: `Soil pH is ${ph.toFixed(1)}, which is too alkaline for maize.` };
    }

    return { name: "Soil pH", result: "good", detail: `Soil pH is ${ph.toFixed(1)}, which suits maize.` };
}



const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

export function formatDay(date: string): string {
    const [month, day] = date.split("-");

    return `${Number(day)} ${months[Number(month) - 1]}`;
}



export function checkSeason(windows: PlantingWindow[], today: string): Check {
    const open = windows.find((window) => isOpen(window, today));

    if (open) {
        return { name: "Season", result: "good", detail: `Planting time, until ${formatDay(open.end_date)}.` };
    }

    const next = nextWindow(windows, today);

    if (next) {
        return { name: "Season", result: "careful", detail: `The next season starts on ${formatDay(next.start_date)}.` };
    }

    return { name: "Season", result: "unknown", detail: "No planting dates for this zone yet." };
}



export type Answer = {
    kind: "plant" | "wait" | "struggle";
    title: string;
    reason: string;
};

export function getAnswer(season: Check, soilType: Check, ph: Check, next: PlantingWindow | undefined): Answer {
    const problem = [soilType, ph].find((check) => check.result === "poor");

    if (problem) {
        return { kind: "struggle", title: "Maize may struggle here", reason: problem.detail };
    }

    if (season.result === "good") {
        return { kind: "plant", title: "Plant maize now", reason: season.detail };
    }

    if (next) {
        return { kind: "wait", title: `Wait until ${formatDay(next.start_date)}`, reason: "It isn't planting time yet." };
    }

    return { kind: "wait", title: "No planting dates yet", reason: season.detail };
}