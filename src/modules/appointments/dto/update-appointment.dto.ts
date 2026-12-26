import { z } from "zod";

export const updateAppointmentSchema = z.object({
  status: z.enum(["CONFIRMED", "REJECTED", "COMPLETED"]),
});

export type UpdateAppointmentDTO = z.infer<typeof updateAppointmentSchema>;
