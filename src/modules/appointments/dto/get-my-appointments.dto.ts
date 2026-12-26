import { z } from "zod";
import { validationPaginationSchema } from "validation/pagination.validation.js";

export const getMyAppointmentsSchema = validationPaginationSchema.extend({
  status: z
    .enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"])
    .optional(),

  sortBy: z.enum(["date", "createdAt"]).default("date"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export type GetMyAppointmentsDTO = z.infer<typeof getMyAppointmentsSchema>;
