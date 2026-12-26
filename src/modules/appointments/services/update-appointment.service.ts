import { AppError } from "shared/errors/app-error.js";
import type { Role } from "@prisma/client";
import type { UpdateAppointmentDTO } from "../dto/update-appointment.dto.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";

export class UpdateAppointmentService {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(
    userId: string,
    role: Role,
    id: string,
    status: UpdateAppointmentDTO["status"],
  ) {
    const appointment = await this.appointmentRepository.getAppointmentById(id);

    if (!appointment) {
      throw new AppError("Appointment not found", 404);
    }

    if (role === "DOCTOR") {
      const doctor = await this.doctorRepository.findByUserId(userId);

      if (!doctor) {
        throw new AppError("Doctor not found", 404);
      }

      if (doctor.id !== appointment.doctorId) {
        throw new AppError(
          "You are unauthorized to update this appointment",
          403,
        );
      }
    } else if (role !== "ADMIN") {
      throw new AppError(
        "You are unauthorized to update this appointment",
        403,
      );
    }

    const result = await this.appointmentRepository.updateAppointmentSafely(
      id,
      { status },
    );

    if (!result.success) {
      if (result.reason === "NOT_FOUND") {
        throw new AppError("Appointment not found", 404);
      }

      throw new AppError("Invalid status change", 400);
    }

    return result.appointment;
  }
}
