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
        const offline = error === "can't reach the server";

        return (
            <main className="flex flex-1 flex-col justify-center gap-3 px-7">
                <h1 className="text-4xl font-extrabold">{offline ? "Can't connect right now" : "Something went wrong"}</h1>
                <p className="text-lg text-muted">{offline ? "Check your internet and try again." : "Please try again in a few minutes."}</p>
            </main>
        );
    }

    if (data === null) {
        return <main className="flex-1 p-7">Loading...</main>;
    }

    const colours = { plant: "bg-good", struggle: "bg-heat", wait: "bg-quiet" };
    const colour = colours[data.answer.kind];

    return (
        <main className="flex flex-1 flex-col">
            <section className={`${colour} flex h-111 flex-col justify-between px-7 py-9 text-white`}>
                <p className="text-[25px] font-bold">For your next crop</p>
                <div>
                    <h1 className="mb-4 text-[62px] leading-none font-extrabold tracking-tight">{data.answer.title}</h1>
                    <p className="text-[21px] font-semibold">{data.answer.reason}</p>
                </div>
            </section>
            <section className="flex flex-col gap-6 px-7 py-8">
                {data.checks.map((check) => (
                    <div key={check.name}>
                        <p className="text-[17px] text-muted">{check.name}</p>
                        <p className="text-[21px] font-semibold">{check.detail}</p>
                    </div>
                ))}
            </section>
        </main>
    );
}