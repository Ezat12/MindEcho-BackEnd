import { AppError } from "shared/errors/app-error.js";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { IDoctorDayOffRepository } from "../repository/doctor-day-off.repository.js";

export class GetDoctorDayOffByIdService {
  constructor(
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
  ) {}

  async execute(dayOffId: string): Promise<DoctorDayOff> {
    const doctorDayOff =
      await this.doctorDayOffRepository.getDoctorDayOffById(dayOffId);

    if (!doctorDayOff) {
      throw new AppError("Doctor day off not found", 404);
    }

    return doctorDayOff;
  }
}
