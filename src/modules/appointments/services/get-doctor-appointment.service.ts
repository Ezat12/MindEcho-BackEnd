import { AppError } from "shared/errors/app-error.js";
import type { GetDoctorAppointmentsDTO } from "../dto/get-doctor-appointment.dto.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";

export class GetDoctorAppointmentsService {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly doctorRepository: IDoctorRepository,
  ) {}

  async execute(userId: string, query: GetDoctorAppointmentsDTO) {
    const doctor = await this.doctorRepository.findByUserId(userId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    const { appointments, total } =
      await this.appointmentRepository.getDoctorAppointments(doctor.id, query);

    return {
      appointments,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }
}
