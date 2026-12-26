import { z } from "zod";
import { validationPaginationSchema } from "validation/pagination.validation.js";

export const getDoctorAppointmentsSchema = validationPaginationSchema.extend({
  status: z
    .enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"])
    .optional(),

  sortBy: z.enum(["date", "createdAt"]).default("date"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export type GetDoctorAppointmentsDTO = z.infer<
  typeof getDoctorAppointmentsSchema
>;
