import type { GetAllAppointmentsDTO } from "../dto/get-all-appointments.dto.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";

export class GetAllAppointmentsService {
  constructor(private readonly appointmentRepository: IAppointmentRepository) {}

  async execute(query: GetAllAppointmentsDTO) {
    const { appointments, total } =
      await this.appointmentRepository.getAllAppointments(query);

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
