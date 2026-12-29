export function sunlightWord(lux: number): string {
    if (lux < 100) {
        return "Dark";
    }
    else if (lux < 10000) {
        return "Low";
    }
    else if (lux < 32000) {
        return "Medium";
    }
    return "High";
}


export function timeAgo(time: string): string {
    const minutes = Math.floor((Date.now() - Date.parse(time)) / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(minutes / 1440);

    if (minutes < 60) {
        return `${minutes} ${minutes === 1 ? "minute": "minutes"} ago`;
    }
    else if (minutes < 1440) {
        return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    }
    return `${days} ${days === 1 ? "day": "days"} ago`;
}