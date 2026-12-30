export type PlantingWindow = {
    season: string;
    start_date: string;
    end_date: string;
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