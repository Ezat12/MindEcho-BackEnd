import { z } from "zod";

export const createDoctorDayOffSchema = z
  .object({
    doctorId: z.string().min(1, "Doctor ID is required"),

    date: z.iso.date({
      error: "Date must be in YYYY-MM-DD format",
    }),

    reason: z.string().optional(),

    startTime: z.iso
      .time({
        precision: -1,
        error: "Start time must be in HH:mm format",
      })
      .optional(),

    endTime: z.iso
      .time({
        precision: -1,
        error: "End time must be in HH:mm format",
      })
      .optional(),
  })
  .refine(
    (data) =>
      (data.startTime === undefined && data.endTime === undefined) ||
      (data.startTime !== undefined && data.endTime !== undefined),
    {
      message:
        "Both startTime and endTime are required for a partial-day off, or omit both for a full-day off",
      path: ["endTime"],
    },
  )
  .refine(
    (data) => !data.startTime || !data.endTime || data.startTime < data.endTime,
    {
      message: "Start time must be before end time",
      path: ["endTime"],
    },
  );

export type CreateDoctorDayOffInput = z.infer<typeof createDoctorDayOffSchema>;
