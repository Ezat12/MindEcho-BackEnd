import { prisma } from "config/prisma.js";
import type { Appointment } from "../domain/appointment.js";
import type {
  CreateAppointmentData,
  CreateAppointmentSafelyResult,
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

  async createAppointmentSafely(
    data: CreateAppointmentData,
  ): Promise<CreateAppointmentSafelyResult> {
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM "Doctors" WHERE id = ${data.doctorId} FOR UPDATE
      `;

      await tx.$queryRaw`
        SELECT id FROM "users" WHERE id = ${data.patientId} FOR UPDATE
      `;

      const overlappingDoctorAppointments = await tx.appointment.findMany({
        where: {
          doctorId: data.doctorId,
          date: data.date,
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
          startTime: {
            lt: data.endTime,
          },
          endTime: {
            gt: data.startTime,
          },
        },
      });

      if (overlappingDoctorAppointments.length > 0) {
        return { success: false, conflict: "DOCTOR" };
      }

      const overlappingPatientAppointments = await tx.appointment.findMany({
        where: {
          patientId: data.patientId,
          date: data.date,
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
          startTime: {
            lt: data.endTime,
          },
          endTime: {
            gt: data.startTime,
          },
        },
      });

      if (overlappingPatientAppointments.length > 0) {
        return { success: false, conflict: "PATIENT" };
      }

      const appointment = await tx.appointment.create({
        data: {
          patientId: data.patientId,
          doctorId: data.doctorId,
          date: data.date,
          startTime: data.startTime,
          endTime: data.endTime,
        },
      });

      return { success: true, appointment };
    });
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

  async getOverlappingAppointmentsByPatientId(
    patientId: string,
    date: Date,
    startTime: Date,
    endTime: Date,
  ): Promise<Appointment[]> {
    return await prisma.appointment.findMany({
      where: {
        patientId,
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
