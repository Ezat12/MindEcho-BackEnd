import type { AppointmentStatus } from "@prisma/client";
import type { Appointment } from "../domain/appointment.js";

export interface CreateAppointmentData {
  patientId: string;
  doctorId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
}
export type AppointmentConflict = "DOCTOR" | "PATIENT";

export type CreateAppointmentSafelyResult =
  | { success: true; appointment: Appointment }
  | { success: false; conflict: AppointmentConflict };

export interface IAppointmentRepository {
  createAppointment(data: CreateAppointmentData): Promise<Appointment>;
  createAppointmentSafely(
    data: CreateAppointmentData,
  ): Promise<CreateAppointmentSafelyResult>;
  // updateAppointmentStatus(
  //   id: string,
  //   status: AppointmentStatus,
  // ): Promise<Appointment>;
  // getAppointmentById(id: string): Promise<Appointment | null>;
  getAppointmentsByDoctorId(doctorId: string): Promise<Appointment[]>;
  getOverlappingAppointments(
    doctorId: string,
    date: Date,
    startTime: Date,
    endTime: Date,
  ): Promise<Appointment[]>;
  getOverlappingAppointmentsByPatientId(
    patientId: string,
    date: Date,
    startTime: Date,
    endTime: Date,
  ): Promise<Appointment[]>;
  // getAppointmentsByPatientId(patientId: string): Promise<Appointment[]>;
}
