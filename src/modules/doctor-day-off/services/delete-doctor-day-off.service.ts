import { AppError } from "shared/errors/app-error.js";
import type { Role } from "@prisma/client";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";

export class DeleteDoctorDayOffService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(id: string, userId: string, role: Role): Promise<void> {
    const dayOff = await this.doctorDayOffRepository.getDoctorDayOffById(id);

    if (!dayOff) {
      throw new AppError("Doctor day off not found", 404);
    }

    const doctor = await this.doctorRepository.getDoctorById(dayOff.doctorId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    if (role !== "ADMIN" && doctor.userId !== userId) {
      throw new AppError("Unauthorized to delete this doctor day off", 403);
    }

    await this.doctorDayOffRepository.deleteDoctorDayOff(id);
  }
}
