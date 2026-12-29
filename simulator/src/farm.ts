export function airTempAt(hour: number): number {
    const wave = Math.cos(((hour - 14) / 24) * 2 * Math.PI);
    return 27 + 5 * wave;
}


export function drySoil(moisture: number, airTemp: number): number {
    if (airTemp > 28) {
        moisture -= 0.4;
    } else {
        moisture -= 0.15;
    }

    return Math.max(0, moisture);
}


export function humidityAt(airTemp: number): number {
    return 75 - 2 * (airTemp - 27);
}


export function lightAt(hour: number): number {
    return Math.max(0, 90000 * Math.sin(((hour - 6) / 12) * Math.PI));
}


export function rainfall(): number {
    if (Math.random() < 0.02) {
        return Math.random() * 10 + 5;
    }
    return 0;
}