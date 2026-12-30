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