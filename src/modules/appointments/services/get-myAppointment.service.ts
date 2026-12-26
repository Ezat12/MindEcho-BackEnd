import type { GetMyAppointmentsDTO } from "../dto/get-my-appointments.dto.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";

export class GetMyAppointmentsService {
  constructor(private readonly appointmentRepository: IAppointmentRepository) {}

  async execute(patientId: string, query: GetMyAppointmentsDTO) {
    const { appointments, total } =
      await this.appointmentRepository.getMyAppointments(patientId, query);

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
