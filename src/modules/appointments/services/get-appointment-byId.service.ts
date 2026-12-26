import { AppError } from "shared/errors/app-error.js";
import type { Role } from "@prisma/client";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";

export class GetAppointmentByIdService {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(id: string, userId: string, role: Role) {
    const appointment = await this.appointmentRepository.getAppointmentById(id);

    if (!appointment) {
      throw new AppError("Appointment not found", 404);
    }

    if (role === "ADMIN") {
      return appointment;
    }

    if (role === "CLIENT") {
      if (appointment.patientId !== userId) {
        throw new AppError(
          "You are unauthorized to access this appointment",
          403,
        );
      }

      return appointment;
    }

    if (role === "DOCTOR") {
      const doctor = await this.doctorRepository.findByUserId(userId);

      if (!doctor) {
        throw new AppError("Doctor not found", 404);
      }

      if (appointment.doctorId !== doctor.id) {
        throw new AppError(
          "You are unauthorized to access this appointment",
          403,
        );
      }

      return appointment;
    }

    throw new AppError("You are unauthorized to access this appointment", 403);
  }
}
