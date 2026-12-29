import { useState, useEffect } from "react";
import { sunlightWord, timeAgo } from "./format.ts";
import { Figure } from "./Figure.tsx";

type FarmAdvice = {
	farm: string;
	crop: string;
	stage: string;
	days: number;
	irrigate_below_percent: number;
	advice: string[];
	reading: {
		time_measured: string;
		soil_moisture_percent: number;
		air_temp_c: number;
		humidity_percent: number;
		light_lux: number;
	};
};

export default function App() {
	const [data, setData] = useState<FarmAdvice | null>(null);

	useEffect(() => {
		fetch("/api/farms/1/advice").then((response) => response.json()).then(setData);
	}, []);

	if (data === null) {
		return <p>Loading...</p>;
	}

	return (
		<main className="mx-auto flex min-h-dvh max-w-md flex-col">
			<section className={`${data.advice.length === 0 ? "bg-good" : "bg-irrigate"} flex h-[444px] flex-col justify-between px-7 py-9 text-white`}>
				<div>
					<p className="text-[17px] font-semibold">{data.farm}</p>
					<p className="mt-2 text-[25px] font-bold">Your {data.crop} is {data.stage}</p>
					<p className="text-[17px]">Day {data.days} since planting</p>
				</div>
				<div>
					<h1 className="mb-4 text-[62px] leading-none font-extrabold tracking-tight">{data.advice[0] ?? "Nothing to do today"}</h1>
					<p className="text-[21px] font-semibold">Soil is at {Math.round(data.reading.soil_moisture_percent)}%</p>
					<p className="text-[21px] font-semibold">{data.reading.soil_moisture_percent < data.irrigate_below_percent ? `Maize needs at least ${data.irrigate_below_percent}%` : `Your ${data.crop} has enough water`}</p>
				</div>
			</section>
			<section className="flex flex-1 flex-col justify-between px-7 py-8">
				<div className="grid grid-cols-2 gap-x-5 gap-y-6">
					<Figure label="Soil moisture" value={`${Math.round(data.reading.soil_moisture_percent)}%`} />
					<Figure label="Air" value={`${Math.round(data.reading.air_temp_c)} °C`} />
					<Figure label="Humidity" value={`${Math.round(data.reading.humidity_percent)}%`} />
					<Figure label="Soil moisture" value={sunlightWord(data.reading.light_lux)} />
				</div>
				<p className="text-base text-muted">Updated {timeAgo(data.reading.time_measured)}</p>
			</section>
		</main>
	);
}