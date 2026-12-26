import { z } from "zod";

export const createAppointmentSchema = z.object({
  doctorId: z.string().cuid(),
  date: z.iso.date(),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:mm format"),
});

export type CreateAppointmentDTO = z.infer<typeof createAppointmentSchema>;
