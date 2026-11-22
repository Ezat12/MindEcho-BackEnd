export interface DoctorDayOff {
  id: string;
  doctorId: string;
  date: Date;
  reason: string | null;
  startTime: Date | null;
  endTime: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
