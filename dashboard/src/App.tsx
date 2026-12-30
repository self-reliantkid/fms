import { BrowserRouter, Route, Routes } from "react-router";
import { TabBar } from "./TabBar.tsx";
import { Today } from "./Today.tsx";
import { Settings } from "./Settings.tsx";
import { Planting } from "./Planting.tsx";

export default function App() {
    return (
        <BrowserRouter>
            <div className="mx-auto flex min-h-dvh max-w-md flex-col">
                <Routes>
                    <Route path="/" element={<Today />} />
                    <Route path="/planting" element={<Planting />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
                <TabBar />
            </div>
        </BrowserRouter>
    );
}