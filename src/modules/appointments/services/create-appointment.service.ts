import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import type { CreateAppointmentDTO } from "../dto/create-appointment-schema.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";
import type { Appointment } from "../domain/appointment.js";
import { AppError } from "shared/errors/app-error.js";
import type { IDoctorAvailabilityRepository } from "modules/doctor-availability/repository/doctor-availability.repository.js";
import type { IDoctorDayOffRepository } from "modules/doctor-day-off/repository/doctor-day-off.repository.js";

export class CreateAppointmentService {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly doctorRepository: IDoctorRepository,
    private readonly doctorAvailabilityRepository: IDoctorAvailabilityRepository,
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
  ) {}

  async execute(
    userId: string,
    data: CreateAppointmentDTO,
  ): Promise<Appointment> {
    this.validateAppointmentDateTime(data.date, data.startTime);

    const doctor = await this.doctorRepository.getDoctorById(data.doctorId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    // const appointmentsDoctor =
    //   await this.appointmentRepository.getAppointmentsByDoctorId(data.doctorId);

    const { startTime, endTime } = this.getTime(
      data.startTime,
      doctor.sessionDurationMinutes,
    );

    await this.validateDoctorAvailability(
      data.doctorId,
      data.date,
      startTime,
      endTime,
    );

    await this.validateDoctorDayOff(
      data.doctorId,
      data.date,
      startTime,
      endTime,
    );

    await this.validateAppointmentOverlap(
      data.doctorId,
      new Date(data.date),
      startTime,
      endTime,
    );

    const appointment = await this.appointmentRepository.createAppointment({
      patientId: userId,
      doctorId: data.doctorId,
      date: new Date(data.date),
      startTime: startTime,
      endTime: endTime,
    });

    return appointment;
  }

  private getTime(
    time: string,
    sessionDurationMinutes: number,
  ): { startTime: Date; endTime: Date } {
    const [hours = 0, minutes = 0] = time.split(":").map(Number);

    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + sessionDurationMinutes;

    if (endMinutes >= 24 * 60) {
      throw new AppError("Appointment cannot extend beyond midnight", 400);
    }

    const startTime = new Date(`1970-01-01T${time}:00.000Z`);

    const endTime = new Date(Date.UTC(1970, 0, 1, 0, endMinutes));

    return { startTime, endTime };
  }

  private validateAppointmentDateTime(date: string, time: string): void {
    const appointmentDateTime = new Date(`${date}T${time}:00+02:00`);

    if (appointmentDateTime <= new Date()) {
      throw new AppError("Cannot book an appointment in the past", 400);
    }
  }

  private async validateDoctorAvailability(
    doctorId: string,
    date: string,
    startTime: Date,
    endTime: Date,
  ): Promise<void> {
    const [year, month, day] = date.split("-").map(Number);

    const dayOfWeek = new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay();

    const availabilities =
      await this.doctorAvailabilityRepository.getDoctorAvailabilityByDoctorId(
        doctorId,
      );

    const requestedStart =
      startTime.getUTCHours() * 60 + startTime.getUTCMinutes();

    const requestedEnd = endTime.getUTCHours() * 60 + endTime.getUTCMinutes();

    const isAvailable = availabilities.some((availability) => {
      if (availability.dayOfWeek !== dayOfWeek) {
        return false;
      }

      const availabilityStart =
        availability.startTime.getUTCHours() * 60 +
        availability.startTime.getUTCMinutes();

      const availabilityEnd =
        availability.endTime.getUTCHours() * 60 +
        availability.endTime.getUTCMinutes();

      return (
        requestedStart >= availabilityStart && requestedEnd <= availabilityEnd
      );
    });

    if (!isAvailable) {
      throw new AppError("Doctor is not available during this time", 400);
    }
  }

  private async validateDoctorDayOff(
    doctorId: string,
    date: string,
    startTime: Date,
    endTime: Date,
  ): Promise<void> {
    const dayOff =
      await this.doctorDayOffRepository.getDoctorDayOffByDoctorIdAndDate(
        doctorId,
        date,
      );

    if (!dayOff) return;

    // Full day off
    if (!dayOff.startTime || !dayOff.endTime) {
      throw new AppError("Doctor is off on this date", 400);
    }

    const appointmentStart =
      startTime.getUTCHours() * 60 + startTime.getUTCMinutes();

    const appointmentEnd = endTime.getUTCHours() * 60 + endTime.getUTCMinutes();

    const dayOffStart =
      dayOff.startTime.getUTCHours() * 60 + dayOff.startTime.getUTCMinutes();

    const dayOffEnd =
      dayOff.endTime.getUTCHours() * 60 + dayOff.endTime.getUTCMinutes();

    const hasOverlap =
      appointmentStart < dayOffEnd && appointmentEnd > dayOffStart;

    if (hasOverlap) {
      throw new AppError("Doctor is off during this time", 400);
    }
  }

  private async validateAppointmentOverlap(
    doctorId: string,
    date: Date,
    startTime: Date,
    endTime: Date,
  ): Promise<void> {
    const overlappingAppointments =
      await this.appointmentRepository.getOverlappingAppointments(
        doctorId,
        date,
        startTime,
        endTime,
      );

    if (overlappingAppointments.length > 0) {
      throw new AppError(
        "Doctor already has an appointment during this time",
        409,
      );
    }
  }
}
