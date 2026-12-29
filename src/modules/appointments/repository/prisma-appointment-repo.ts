import { prisma } from "config/prisma.js";
import type { Appointment } from "../domain/appointment.js";
import type {
  CancelAppointmentSafelyResult,
  CreateAppointmentData,
  CreateAppointmentSafelyResult,
  IAppointmentRepository,
  UpdateAppointmentSafelyResult,
} from "./appointment-repository.js";
import type { AppointmentStatus, Prisma, Role } from "@prisma/client";
import type { UpdateAppointmentDTO } from "../dto/update-appointment.dto.js";
import type { GetMyAppointmentsDTO } from "../dto/get-my-appointments.dto.js";
import type { GetDoctorAppointmentsDTO } from "../dto/get-doctor-appointment.dto.js";
import type { GetAllAppointmentsDTO } from "../dto/get-all-appointments.dto.js";

type AllowedStatus = UpdateAppointmentDTO["status"];

const allowedTransitions: Record<AppointmentStatus, AllowedStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["COMPLETED"],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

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

  async getAppointmentById(id: string): Promise<Appointment | null> {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });
    return appointment;
  }

  async updateAppointmentStatus(
    id: string,
    status: AppointmentStatus,
  ): Promise<Appointment> {
    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: { status },
    });
    return updatedAppointment;
  }

  async updateAppointmentSafely(
    id: string,
    data: UpdateAppointmentDTO,
  ): Promise<UpdateAppointmentSafelyResult> {
    return await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Appointment" WHERE id = ${id} FOR UPDATE`;

      const appointment = await tx.appointment.findUnique({
        where: { id },
      });

      if (!appointment) {
        return { success: false, reason: "NOT_FOUND" };
      }

      if (!allowedTransitions[appointment.status].includes(data.status)) {
        return { success: false, reason: "INVALID_STATUS" };
      }

      const updatedAppointment = await tx.appointment.update({
        where: { id },
        data: { status: data.status },
      });

      return { success: true, appointment: updatedAppointment };
    });
  }

  async cancelAppointmentSafely(
    id: string,
    userId: string,
    role: Role,
  ): Promise<CancelAppointmentSafelyResult> {
    return await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
      SELECT id FROM "Appointments"
      WHERE id = ${id}
      FOR UPDATE
    `;

      const appointment = await tx.appointment.findUnique({
        where: { id },
      });

      if (!appointment) {
        return { success: false, reason: "NOT_FOUND" };
      }

      if (role === "CLIENT" && appointment.patientId !== userId) {
        return { success: false, reason: "FORBIDDEN" };
      }

      if (
        appointment.status !== "PENDING" &&
        appointment.status !== "CONFIRMED"
      ) {
        return { success: false, reason: "INVALID_STATUS" };
      }

      const updatedAppointment = await tx.appointment.update({
        where: { id },
        data: { status: "CANCELLED" },
      });

      return { success: true, appointment: updatedAppointment };
    });
  }

  async getMyAppointments(patientId: string, query: GetMyAppointmentsDTO) {
    const { page, limit, status, sortBy, order } = query;

    const where: Prisma.AppointmentWhereInput = {
      patientId,
      ...(status && { status }),
    };

    const [appointments, total] = await prisma.$transaction([
      prisma.appointment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          [sortBy]: order,
        },
      }),

      prisma.appointment.count({ where }),
    ]);

    return { appointments, total };
  }

  async getDoctorAppointments(
    doctorId: string,
    query: GetDoctorAppointmentsDTO,
  ) {
    const { page, limit, status, sortBy, order } = query;

    const where: Prisma.AppointmentWhereInput = {
      doctorId,
      ...(status && { status }),
    };

    const [appointments, total] = await prisma.$transaction([
      prisma.appointment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          [sortBy]: order,
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    return { appointments, total };
  }

  async getAllAppointments(query: GetAllAppointmentsDTO) {
    const { page, limit, status, doctorId, patientId, sortBy, order } = query;

    const where: Prisma.AppointmentWhereInput = {
      ...(status && { status }),
      ...(doctorId && { doctorId }),
      ...(patientId && { patientId }),
    };

    const [appointments, total] = await prisma.$transaction([
      prisma.appointment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          [sortBy]: order,
        },
        include: {
          patient: true,
          doctor: true,
        },
      }),

      prisma.appointment.count({ where }),
    ]);

    return { appointments, total };
  }

  async getAppointmentsForAvailableSlots(
    doctorId: string,
    date: Date,
  ): Promise<Appointment[]> {
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        date,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      orderBy: {
        startTime: "asc",
      },
    });

    return appointments;
  }
}
