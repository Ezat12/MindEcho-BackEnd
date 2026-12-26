import { z } from "zod";
import { validationPaginationSchema } from "validation/pagination.validation.js";

export const getAllAppointmentsSchema = validationPaginationSchema.extend({
  status: z
    .enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"])
    .optional(),

  doctorId: z.string().optional(),
  patientId: z.string().optional(),

  sortBy: z.enum(["date", "createdAt"]).default("date"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export type GetAllAppointmentsDTO = z.infer<typeof getAllAppointmentsSchema>;
