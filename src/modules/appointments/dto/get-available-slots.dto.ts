import { z } from "zod";

export const getAvailableSlotsSchema = z.object({
  doctorId: z.string().cuid("Invalid doctorId format"),

  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Invalid date"),
});

export type GetAvailableSlotsDTO = z.infer<typeof getAvailableSlotsSchema>;
