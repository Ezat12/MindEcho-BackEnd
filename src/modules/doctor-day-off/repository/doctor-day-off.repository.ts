import type { DoctorDayOff } from "../domain/doctor-day-off.js";
import type { CreateDoctorDayOffInput } from "../dto/create-doctor-day-off.schema.js";
import type { UpdateDoctorDayOffInput } from "../dto/update-doctor-day-off.schema.js";

export interface IDoctorDayOffRepository {
  createDoctorDayOff(data: CreateDoctorDayOffInput): Promise<DoctorDayOff>;

  getDoctorDayOffById(id: string): Promise<DoctorDayOff | null>;

  getDoctorDayOffByDoctorId(doctorId: string): Promise<DoctorDayOff[]>;

  getDoctorDayOffByDoctorIdAndDate(
    doctorId: string,
    date: string,
  ): Promise<DoctorDayOff | null>;

  updateDoctorDayOff(
    id: string,
    data: UpdateDoctorDayOffInput,
  ): Promise<DoctorDayOff>;

  deleteDoctorDayOff(id: string): Promise<void>;
}
