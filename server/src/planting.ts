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