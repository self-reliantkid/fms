export type Stage = {
    stage: string;
    start_day: number;
    irrigate_below_percent: number;
    temp_warn: number | null;
    temp_serious: number | null;
};

export type Advice = {
    kind: "water" | "heat" | "sensor";
    title: string;
    reason: string;
};


export function findStage(stages: Stage[], days: number): Stage | undefined {
    let result: Stage | undefined;

    for (const stage of stages) {
        if (days >= stage.start_day) {
            result = stage;
        }
    }

    return result;
}


export function getAdvice(stage: Stage, soilMoisture: number, airTemp: number | null): Advice[] {
    const advice: Advice[] = [];

    if (soilMoisture < stage.irrigate_below_percent) {
        advice.push({
            kind: "water",
            title: "Irrigate today",
            reason: `Soil is at ${Math.round(soilMoisture)}%. It needs at least ${stage.irrigate_below_percent}%.`,
        });
    }

    if (airTemp !== null) {
        if (stage.temp_serious !== null && airTemp >= stage.temp_serious) {
            advice.push({
                kind: "heat",
                title: "Dangerous heat",
                reason: `It is ${Math.round(airTemp)}°C, which can harm your crops. Keep the soil moist.`,
            });
        }
        else if (stage.temp_warn !== null && airTemp >= stage.temp_warn) {
            advice.push({
                kind: "heat",
                title: "Keep the soil moist",
                reason: `Temperature is at ${Math.round(airTemp)}°C. It is a very hot day.`,
            })
        }
    }

    return advice;
}


export function daysSince(date: string): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.floor((Date.now() - Date.parse(date)) / msPerDay);
}


export function sensorAdvice(timeMeasured: string): Advice | null {
    const hours = (Date.now() - Date.parse(timeMeasured)) / (60 * 60 * 1000);
    if (hours > 6) {
        return {
            kind: "sensor",
            title: "Check your sensor",
            reason: `No new figures for ${Math.floor(hours)} hours, so today's advice may be wrong.`,
        };
    }

    return null;
}



export function median(values: number[]): number | null {
    if (values.length === 0) {
        return null;
    }

    const sorted = [...values].sort((a, b) => a - b);

    if (sorted.length % 2 !== 0) {
        return sorted[Math.floor(sorted.length / 2)];
    }

    return (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
}



export function mostUrgent(advice: Advice[]) {
    const order = ["water", "heat", "sensor"];
    const sorted = [...advice].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
    return sorted[0];
}