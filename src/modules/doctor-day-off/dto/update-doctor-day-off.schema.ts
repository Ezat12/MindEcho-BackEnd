import { z } from "zod";

export const updateDoctorDayOffSchema = z
  .object({
    date: z.iso
      .date({
        error: "Date must be in YYYY-MM-DD format",
      })
      .optional(),

    reason: z.string().nullable().optional(),

    startTime: z.iso
      .time({
        precision: -1,
        error: "Start time must be in HH:mm format",
      })
      .nullable()
      .optional(),

    endTime: z.iso
      .time({
        precision: -1,
        error: "End time must be in HH:mm format",
      })
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })
  .refine(
    (data) =>
      (data.startTime === undefined) === (data.endTime === undefined),
    {
      message:
        "Both startTime and endTime are required for a partial-day off, or both must be null for a full-day off",
      path: ["endTime"],
    },
  )
  .refine(
    (data) =>
      data.startTime === undefined ||
      (data.startTime === null && data.endTime === null) ||
      (data.startTime !== null && data.endTime !== null),
    {
      message:
        "Both startTime and endTime are required for a partial-day off, or both must be null for a full-day off",
      path: ["endTime"],
    },
  )
  .refine(
    (data) =>
      data.startTime == null ||
      data.endTime == null ||
      data.startTime < data.endTime,
    {
      message: "Start time must be before end time",
      path: ["endTime"],
    },
  );

export type UpdateDoctorDayOffInput = z.infer<typeof updateDoctorDayOffSchema>;
