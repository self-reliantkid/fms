import { z } from "zod";

export const readingSchema = z.object({
    id: z.string(),
    node: z.string(),
    time_measured: z.iso.datetime(),
    soil_moisture_percent: z.number().min(0).max(100),
    air_temp_c: z.number().min(-20).max(60),
    humidity_percent: z.number().min(0).max(100),
    light_lux: z.number().min(0),
    soil_ph: z.number().min(0).max(14),
});

export type Reading = z.infer<typeof readingSchema>;