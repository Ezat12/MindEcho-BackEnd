import { prisma } from "config/prisma.js";
import type { DoctorDayOff as PrismaDoctorDayOff } from "@prisma/client";
import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { CreateDoctorDayOffInput } from "../dto/create-doctor-day-off.schema.js";
import type { UpdateDoctorDayOffInput } from "../dto/update-doctor-day-off.schema.js";
import type { IDoctorDayOffRepository } from "./doctor-day-off.repository.js";

const toUtcDate = (date: string): Date => new Date(`${date}T00:00:00.000Z`);

const toUtcTime = (time: string): Date =>
  new Date(`1970-01-01T${time}:00.000Z`);

export class PrismaDoctorDayOffRepository implements IDoctorDayOffRepository {
  private toDomain(data: PrismaDoctorDayOff): DoctorDayOff {
    return {
      id: data.id,
      doctorId: data.doctorId,
      date: data.date,
      reason: data.reason,
      startTime: data.startTime,
      endTime: data.endTime,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }

  async createDoctorDayOff(
    data: CreateDoctorDayOffInput,
  ): Promise<DoctorDayOff> {
    const dayOff = await prisma.doctorDayOff.create({
      data: {
        doctorId: data.doctorId,
        date: toUtcDate(data.date),
        reason: data.reason ?? null,
        startTime: data.startTime ? toUtcTime(data.startTime) : null,
        endTime: data.endTime ? toUtcTime(data.endTime) : null,
      },
    });

    return this.toDomain(dayOff);
  }

  async getDoctorDayOffById(id: string): Promise<DoctorDayOff | null> {
    const dayOff = await prisma.doctorDayOff.findUnique({
      where: { id },
    });

    return dayOff ? this.toDomain(dayOff) : null;
  }

  async getDoctorDayOffByDoctorId(doctorId: string): Promise<DoctorDayOff[]> {
    const dayOffs = await prisma.doctorDayOff.findMany({
      where: { doctorId },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return dayOffs.map((item) => this.toDomain(item));
  }

  async getDoctorDayOffByDoctorIdAndDate(
    doctorId: string,
    date: string,
  ): Promise<DoctorDayOff | null> {
    const dayOff = await prisma.doctorDayOff.findUnique({
      where: {
        doctorId_date: {
          doctorId,
          date: toUtcDate(date),
        },
      },
    });

    return dayOff ? this.toDomain(dayOff) : null;
  }

  async updateDoctorDayOff(
    id: string,
    data: UpdateDoctorDayOffInput,
  ): Promise<DoctorDayOff> {
    const dayOff = await prisma.doctorDayOff.update({
      where: { id },
      data: {
        ...(data.date !== undefined && {
          date: toUtcDate(data.date),
        }),
        ...(data.reason !== undefined && {
          reason: data.reason,
        }),
        ...(data.startTime !== undefined && {
          startTime: data.startTime ? toUtcTime(data.startTime) : null,
        }),
        ...(data.endTime !== undefined && {
          endTime: data.endTime ? toUtcTime(data.endTime) : null,
        }),
      },
    });

    return this.toDomain(dayOff);
  }

  async deleteDoctorDayOff(id: string): Promise<void> {
    await prisma.doctorDayOff.delete({
      where: { id },
    });
  }
}
