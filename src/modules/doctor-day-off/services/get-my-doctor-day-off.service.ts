import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";
import { AppError } from "shared/errors/app-error.js";

export class GetMyDoctorDayOffService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(userId: string): Promise<DoctorDayOff[]> {
    const existingDoctor = await this.doctorRepository.findByUserId(userId);

    if (!existingDoctor) {
      throw new AppError("Doctor not found", 404);
    }

    return this.doctorDayOffRepository.getDoctorDayOffByDoctorId(
      existingDoctor.id,
    );
  }
}
