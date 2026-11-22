import { z } from "zod";

export const doctorDayOffIdParamSchema = z.object({
  doctorDayOffId: z.string().cuid(),
});
