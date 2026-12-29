import { useState, useEffect } from "react";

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
		fetch("api/farms/1/advice").then((response) => response.json()).then(setData);
	}, []);

	if (data === null) {
		return <p>Loading...</p>;
	}

	return (
		<main>
			<p>{data.farm}</p>
			<p>Your {data.crop} is {data.stage}</p>
			<p>Day {data.days} since planting</p>
			<h1>{data.advice[0] ?? "Nothing to do today"}</h1>
			<p>Soil is at {Math.round(data.reading.soil_moisture_percent)}%</p>
			<p>{data.reading.soil_moisture_percent < data.irrigate_below_percent ? `Maize needs at least ${data.irrigate_below_percent}%` : `Your ${data.crop} has enough water`}</p>
			<p>Soil moisture</p>
			<p>{Math.round(data.reading.soil_moisture_percent)}%</p>
			<p>Air</p>
			<p>{Math.round(data.reading.air_temp_c)} °C</p>
			<p>Humidity</p>
			<p>{Math.round(data.reading.humidity_percent)}%</p>
			<p>Sunlight</p>
			<p>High</p>
			<p>Updated 10 minutes ago</p>
		</main>
	);
}