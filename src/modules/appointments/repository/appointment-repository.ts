import type { AppointmentStatus, Role } from "@prisma/client";
import type { Appointment } from "../domain/appointment.js";
import type { UpdateAppointmentDTO } from "../dto/update-appointment.dto.js";
import type { GetMyAppointmentsDTO } from "../dto/get-my-appointments.dto.js";
import type { GetDoctorAppointmentsDTO } from "../dto/get-doctor-appointment.dto.js";
import type { GetAllAppointmentsDTO } from "../dto/get-all-appointments.dto.js";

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

export type UpdateAppointmentSafelyResult =
  | { success: true; appointment: Appointment }
  | { success: false; reason: "NOT_FOUND" | "INVALID_STATUS" };

export type CancelAppointmentSafelyResult =
  | { success: true; appointment: Appointment }
  | {
      success: false;
      reason: "NOT_FOUND" | "FORBIDDEN" | "INVALID_STATUS";
    };

export interface IAppointmentRepository {
  // Create appointment
  createAppointment(data: CreateAppointmentData): Promise<Appointment>;
  createAppointmentSafely(
    data: CreateAppointmentData,
  ): Promise<CreateAppointmentSafelyResult>;

  // Update appointment
  updateAppointmentSafely(
    id: string,
    data: UpdateAppointmentDTO,
  ): Promise<UpdateAppointmentSafelyResult>;

  updateAppointmentStatus(
    id: string,
    status: AppointmentStatus,
  ): Promise<Appointment>;

  // Get appointments
  getAppointmentById(id: string): Promise<Appointment | null>;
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

  cancelAppointmentSafely(
    id: string,
    userId: string,
    role: Role,
  ): Promise<CancelAppointmentSafelyResult>;

  getMyAppointments(
    patientId: string,
    query: GetMyAppointmentsDTO,
  ): Promise<{
    appointments: Appointment[];
    total: number;
  }>;

  getDoctorAppointments(
    doctorId: string,
    query: GetDoctorAppointmentsDTO,
  ): Promise<{
    appointments: Appointment[];
    total: number;
  }>;

  getAllAppointments(query: GetAllAppointmentsDTO): Promise<{
    appointments: Appointment[];
    total: number;
  }>;

  getAppointmentsForAvailableSlots(
    doctorId: string,
    date: Date,
  ): Promise<Appointment[]>;
}
