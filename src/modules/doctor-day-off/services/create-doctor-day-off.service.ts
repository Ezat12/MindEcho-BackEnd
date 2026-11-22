import { Prisma } from "@prisma/client";
import type { Role } from "@prisma/client";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import { AppError } from "shared/errors/app-error.js";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { CreateDoctorDayOffInput } from "../dto/create-doctor-day-off.schema.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";

export class CreateDoctorDayOffService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(
    data: CreateDoctorDayOffInput,
    userId: string,
    role: Role,
  ): Promise<DoctorDayOff> {
    const doctor = await this.doctorRepository.getDoctorById(data.doctorId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    if (role !== "ADMIN" && doctor.userId.toString() !== userId.toString()) {
      throw new AppError(
        "Unauthorized to create day off for this doctor",
        403,
      );
    }

    const existingDayOff =
      await this.doctorDayOffRepository.getDoctorDayOffByDoctorIdAndDate(
        data.doctorId,
        data.date,
      );

    if (existingDayOff) {
      throw new AppError("Day off already exists for this doctor on this date", 409);
    }

    try {
      return await this.doctorDayOffRepository.createDoctorDayOff(data);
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
