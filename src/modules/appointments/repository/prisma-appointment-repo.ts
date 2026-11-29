import { prisma } from "config/prisma.js";
import type { Appointment } from "../domain/appointment.js";
import type {
  CreateAppointmentData,
  IAppointmentRepository,
} from "./appointment-repository.js";

export class PrismaAppointmentRepository implements IAppointmentRepository {
  async createAppointment(data: CreateAppointmentData): Promise<Appointment> {
    const appointment = await prisma.appointment.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
      },
    });

    return appointment;
  }

  async getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]> {
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
      },
    });

    return appointments;
  }

  async getOverlappingAppointments(
    doctorId: string,
    date: Date,
    startTime: Date,
    endTime: Date,
  ): Promise<Appointment[]> {
    return await prisma.appointment.findMany({
      where: {
        doctorId,
        date,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
        startTime: {
          lt: endTime,
        },
        endTime: {
          gt: startTime,
        },
      },
    });
  }
}
