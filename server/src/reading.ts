import { z } from "zod";

export const readingSchema = z.object({
    node: z.string(),
    time_measured: z.iso.datetime(),
    soil_moisture_percent: z.number().min(0).max(100),
    soil_ph: z.number().min(0).max(14),
});

export type Reading = z.infer<typeof readingSchema>;