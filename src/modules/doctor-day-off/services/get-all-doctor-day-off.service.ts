import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";
import { AppError } from "shared/errors/app-error.js";

export class GetAllDoctorDayOffService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(doctorId: string): Promise<DoctorDayOff[]> {
    const existingDoctor = await this.doctorRepository.getDoctorById(doctorId);

    if (!existingDoctor) {
      throw new AppError("Doctor not found", 404);
    }

    return this.doctorDayOffRepository.getDoctorDayOffByDoctorId(doctorId);
  }
}
