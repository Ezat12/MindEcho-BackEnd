import { Prisma } from "@prisma/client";
import type { Role } from "@prisma/client";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import { AppError } from "shared/errors/app-error.js";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { UpdateDoctorDayOffInput } from "../dto/update-doctor-day-off.schema.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";

const formatUtcDate = (date: Date): string => date.toISOString().slice(0, 10);

const formatUtcTime = (date: Date): string =>
  `${String(date.getUTCHours()).padStart(2, "0")}:${String(
    date.getUTCMinutes(),
  ).padStart(2, "0")}`;

export class UpdateDoctorDayOffService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(
    id: string,
    data: UpdateDoctorDayOffInput,
    userId: string,
    role: Role,
  ): Promise<DoctorDayOff> {
    const dayOff = await this.doctorDayOffRepository.getDoctorDayOffById(id);

    if (!dayOff) {
      throw new AppError("Doctor day off not found", 404);
    }

    const doctor = await this.doctorRepository.getDoctorById(dayOff.doctorId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    if (role !== "ADMIN" && doctor.userId !== userId) {
      throw new AppError("Unauthorized to update this doctor day off", 403);
    }

    const updatedStartTime =
      data.startTime !== undefined
        ? data.startTime
        : dayOff.startTime
          ? formatUtcTime(dayOff.startTime)
          : null;

    const updatedEndTime =
      data.endTime !== undefined
        ? data.endTime
        : dayOff.endTime
          ? formatUtcTime(dayOff.endTime)
          : null;

    if ((updatedStartTime === null) !== (updatedEndTime === null)) {
      throw new AppError(
        "Both startTime and endTime are required for a partial-day off, or both must be null for a full-day off",
        400,
      );
    }

    if (
      updatedStartTime !== null &&
      updatedEndTime !== null &&
      updatedStartTime >= updatedEndTime
    ) {
      throw new AppError("Start time must be before end time", 400);
    }

    const updatedDate = data.date ?? formatUtcDate(dayOff.date);

    const existingDayOff =
      await this.doctorDayOffRepository.getDoctorDayOffByDoctorIdAndDate(
        dayOff.doctorId,
        updatedDate,
      );

    if (existingDayOff && existingDayOff.id !== id) {
      throw new AppError("Day off already exists for this doctor on this date", 409);
    }

    try {
      return await this.doctorDayOffRepository.updateDoctorDayOff(id, data);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "Day off already exists for this doctor on this date",
          409,
        );
      }

      throw error;
    }
  }
}
