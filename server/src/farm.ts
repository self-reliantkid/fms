import { z } from "zod";

export const farmSchema = z.object({
    name: z.string().trim().min(1),
    zone: z.enum(["coastal_savannah", "forest", "transition", "guinea_sudan_savannah"]),
    soil_type: z.enum(["sandy_loam", "loam", "sandy", "clay"]),
    planted_on: z.iso.date(),
});