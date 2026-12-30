import { useState, useEffect } from "react";

type PlantingData = {
    crop: string;
    answer: { kind: "plant" | "wait" | "struggle"; title: string; reason: string };
    checks: { name: string; result: "good" | "careful" | "poor" | "unknown"; detail: string }[];
};


export function Planting() {
    const [data, setData] = useState<PlantingData | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch("/api/farms/1/planting");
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
    }, []);

    if (error !== null) {
        return <p>{error}</p>;
    }

    if (data === null) {
        return <p>Loading...</p>;
    }

    return (
        <main className="flex flex-1 flex-col">
            <h1>{data.answer.title}</h1>
            <p>{data.answer.reason}</p>
        </main>
    );
}