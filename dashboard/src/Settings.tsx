import { useEffect, useState } from "react";

type Farm = {
    name: string;
    zone: string;
    soil_type: string;
    planted_on: string;
};

const fieldStyle = "h-[50px] w-full rounded-lg border border-gray-500 px-3.5 text-lg font-semibold text-black";

export function Settings() {
    const [farm, setFarm] = useState<Farm | null>(null);
    const [status, setStatus] = useState("");

    useEffect(() => {
        fetch("/api/farms/1").then((response) => response.json()).then(setFarm);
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
                    <option value="loam">Loam</option>
                    <option value="sandy">Sandy</option>
                    <option value="clay">Clay</option>
                </select>
            </label>

            <label className="text-muted">
                Planted on
                <input type="date" className={`${fieldStyle} min-w-0 appearance-none`} value={farm.planted_on} onChange={(event) => setFarm({ ...farm, planted_on: event.target.value })} />
            </label>

            <button type="button" onClick={save} className="h-14 rounded-lg bg-irrigate text-lg font-bold text-white">
                Save changes
            </button>
            <p role="status" className="text-center text-muted">{status}</p>
        </main>
    );
}