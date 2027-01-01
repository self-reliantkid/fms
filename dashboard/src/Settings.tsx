import { useEffect, useState } from "react";
import { timeAgo } from "./format.ts";

type Farm = {
    name: string;
    zone: string;
    soil_type: string;
    plantings: { crop: string; planted_on: string }[];
    last_reading: string | null;
};

const fieldStyle = "h-[50px] w-full rounded-lg border border-gray-500 px-3.5 text-lg font-semibold text-black";

export function Settings() {
    const [farm, setFarm] = useState<Farm | null>(null);
    const [status, setStatus] = useState("");
    const [error, setError] = useState(false);

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch("/api/farms/1");

                if (response.ok) {
                    setFarm(await response.json());
                } else {
                    setError(true);
                }
            } catch {
                setError(true);
            }
        }

        load();
    }, []);

    async function save() {
        setStatus("Saving...");

        try {
            const response = await fetch("/api/farms/1", {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(farm),
            });

            if (response.ok) {
                setStatus("Saved");
            } else {
                setStatus("Please check your details");
            }
        } catch {
            setStatus("Can't connect right now. Try again later.");
        }
    }

    if (error) {
        return (
            <main className="flex flex-1 flex-col justify-center gap-3 px-7">
                <h1 className="text-4xl font-extrabold">Can't load your farm</h1>
                <p className="text-lg text-muted">Check your internet and try again.</p>
            </main>
        );
    }

    if (farm === null) {
        return <main className="flex-1 p-7">Loading...</main>;
    }

    return (
        <main className="flex flex-1 flex-col gap-5 px-7 py-8">
            <h1 className="text-4xl font-extrabold">Settings</h1>

            <label className="text-muted">
                Name
                <input className={fieldStyle} value={farm.name} onChange={(event) => setFarm({ ...farm, name: event.target.value })} />
            </label>

            <label className="text-muted">
                Zone
                <select className={fieldStyle} value={farm.zone} onChange={(event) => setFarm({ ...farm, zone: event.target.value })}>
                    <option value="coastal_savannah">Coastal savannah</option>
                    <option value="forest">Forest</option>
                    <option value="transition">Transition</option>
                    <option value="guinea_sudan_savannah">Guinea/Sudan savannah</option>
                </select>
            </label>

            <label className="text-muted">
                Soil type
                <select className={fieldStyle} value={farm.soil_type} onChange={(event) => setFarm({ ...farm, soil_type: event.target.value })}>
                    <option value="sandy_loam">Sandy Loam</option>
                    <option value="loam">Loam</option>
                    <option value="sandy">Sandy</option>
                    <option value="clay">Clay</option>
                </select>
            </label>

            <div>
                <p className="text-muted">Your crops</p>
                {farm.plantings.map((planting) => (
                    <p key={planting.crop}>
                        <span className="font-bold capitalize">{planting.crop}: </span>planted{" "}
                        {new Date(planting.planted_on).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                ))}
            </div>

            <button type="button" onClick={save} className="h-14 rounded-lg bg-irrigate text-lg font-bold text-white">
                Save changes
            </button>
            <p role="status" className="text-center text-muted">{status}</p>

            <section className="mt-auto border-t border-gray-300 pt-5">
                <h2 className="text-lg font-bold">Sensor</h2>
                <p className="text-muted">
                    {farm.last_reading === null ? "No figures yet" : `Last heard from ${timeAgo(farm.last_reading)}`}
                </p>
            </section>
        </main>
    );
}