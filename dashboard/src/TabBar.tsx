import { NavLink } from "react-router";
import { SlidersHorizontal, Sprout, Sun } from "lucide-react";

function tabStyle({ isActive }: { isActive: boolean }) {
    return `flex h-[76px] items-center justify-center text-[15px] ${isActive ? "font-bold" : "text-muted"} flex-col gap-1`;
}

export function TabBar() {
    return (
        <nav className="sticky bottom-0 grid grid-cols-3 border-t border-gray-300 bg-white">
            <NavLink to="/" className={tabStyle}><Sun size={24} />Today</NavLink>
            <NavLink to="/planting" className={tabStyle}><Sprout size={24} />Plantings</NavLink>
            <NavLink to="/settings" className={tabStyle}><SlidersHorizontal size={24} />Settings</NavLink>
        </nav>
    );
}