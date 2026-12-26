import { AppError } from "shared/errors/app-error.js";
import type { Role } from "@prisma/client";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";

export class CancelAppointmentService {
  constructor(private readonly appointmentRepository: IAppointmentRepository) {}

  async execute(userId: string, role: Role, id: string) {
    if (role !== "CLIENT" && role !== "ADMIN") {
      throw new AppError("You are unauthorized to cancel appointments", 403);
    }

    const result = await this.appointmentRepository.cancelAppointmentSafely(
      id,
      userId,
      role,
    );

    if (!result.success) {
      switch (result.reason) {
        case "NOT_FOUND":
          throw new AppError("Appointment not found", 404);

        case "FORBIDDEN":
          throw new AppError(
            "You are unauthorized to cancel this appointment",
            403,
          );

        case "INVALID_STATUS":
          throw new AppError("This appointment cannot be cancelled", 400);
      }
    }

    return result.appointment;
  }
}
