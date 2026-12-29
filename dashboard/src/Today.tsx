import { useState, useEffect } from "react";
import { sunlightWord, timeAgo } from "./format.ts";
import { Figure } from "./Figure.tsx";

type FarmAdvice = {
    farm: string;
    crop: string;
    stage: string;
    days: number;
    irrigate_below_percent: number;
    advice: { kind: "water" | "heat" | "sensor"; title: string; reason: string }[];
    reading: {
        time_measured: string;
        soil_moisture_percent: number;
        air_temp_c: number;
        humidity_percent: number;
        light_lux: number;
    };
};


const messages: Record<string, { title: string; detail: string }> = {
    "no readings yet": {
        title: "Waiting for your sensor",
        detail: "Your first figures will show here once it starts sending.",
    },
    "nothing planted": {
        title: "What have you planted?",
        detail: "Add your crop and planting date in Settings.",
    },
    "no stage found": {
        title: "Not planted yet",
        detail: "Your planting date is in the future. You can change it in Settings.",
    },
    "can't reach the server": {
        title: "Can't connect right now",
        detail: "Check your internet and try again. Your sensor keeps recording while you're offline.",
    },
};


export function Today() {
    const [data, setData] = useState<FarmAdvice | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch("/api/farms/1/advice");
                const body = await response.json();

                if (response.ok) {
                    setData(body);
                    setError(null);
                } else {
                    setError(body.error);
                }
            } catch {
                setError("can't reach the server");
            }
        }

        load();
        const timer = setInterval(load, 30000);

        return () => clearInterval(timer);
    }, []);

    if (error !== null) {
        const message = messages[error] ?? { title: "Something went wrong", detail: "Please try again in a few minutes." };

        return (
            <main className="flex flex-1 flex-col justify-center gap-3 px-7">
                <h1 className="text-4xl font-extrabold">{message.title}</h1>
                <p className="text-lg text-muted">{message.detail}</p>
            </main>
        );
    }

    if (data === null) {
        return <p>Loading...</p>;
    }

    const main = data.advice[0];
    const colours = { water: "bg-irrigate", heat: "bg-heat", sensor: "bg-quiet" };
    const colour = main === undefined ? "bg-good" : colours[main.kind];

    return (
        <main className="flex flex-1 flex-col">
            <section className={`${colour} flex h-111 flex-col justify-between px-7 py-9 text-white`}>
                <div>
                    <p className="text-[17px] font-semibold">{data.farm}</p>
                    <p className="mt-2 text-[25px] font-bold">Your {data.crop} is {data.stage}</p>
                    <p className="text-[17px]">Day {data.days} since planting</p>
                </div>
                <div>
                    <h1 className="mb-4 text-[62px] leading-none font-extrabold tracking-tight">{main?.title ?? "Nothing to do today"}</h1>
                    <p className="text-[21px] font-semibold">{main?.reason ?? `Soil is at ${Math.round(data.reading.soil_moisture_percent)}%. Your ${data.crop} has enough water.`}</p>
                </div>
            </section>
            <section className="flex flex-1 flex-col justify-between px-7 py-8">
                <div className="grid grid-cols-2 gap-x-5 gap-y-6">
                    <Figure label="Soil moisture" value={`${Math.round(data.reading.soil_moisture_percent)}%`} />
                    <Figure label="Air" value={`${Math.round(data.reading.air_temp_c)} °C`} />
                    <Figure label="Humidity" value={`${Math.round(data.reading.humidity_percent)}%`} />
                    <Figure label="Sunlight" value={sunlightWord(data.reading.light_lux)} />
                </div>
                <p className="text-base text-muted">Updated {timeAgo(data.reading.time_measured)}</p>
            </section>
        </main>
    );
}