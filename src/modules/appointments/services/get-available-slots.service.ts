import { AppError } from "shared/errors/app-error.js";
import type { IDoctorRepository } from "modules/doctors/repository/doctor.repository.js";
import type { IAppointmentRepository } from "../repository/appointment-repository.js";
import type { IDoctorAvailabilityRepository } from "modules/doctor-availability/repository/doctor-availability.repository.js";
import type { IDoctorDayOffRepository } from "modules/doctor-day-off/repository/doctor-day-off.repository.js";
import type { GetAvailableSlotsDTO } from "../dto/get-available-slots.dto.js";

interface AvailableSlot {
  startTime: string;
  endTime: string;
}

export class GetAvailableSlotsService {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly doctorRepository: IDoctorRepository,
    private readonly doctorAvailabilityRepository: IDoctorAvailabilityRepository,
    private readonly doctorDayOffRepository: IDoctorDayOffRepository,
  ) {}

  async execute(query: GetAvailableSlotsDTO) {
    const { doctorId, date } = query;

    // 1. Get doctor
    const doctor = await this.doctorRepository.getDoctorById(doctorId);

    if (!doctor) {
      throw new AppError("Doctor not found", 404);
    }

    const sessionDuration = doctor.sessionDurationMinutes;

    if (!sessionDuration || sessionDuration <= 0) {
      throw new AppError("Invalid doctor session duration", 500);
    }

    // 2. Parse requested date
    const requestedDate = new Date(`${date}T00:00:00.000Z`);

    const dayOfWeek = requestedDate.getUTCDay();

    // 3. Get doctor's working hours
    const availability =
      await this.doctorAvailabilityRepository.getDoctorAvailabilityByDay(
        doctorId,
        dayOfWeek,
      );

    if (availability.length === 0) {
      return {
        doctorId,
        date,
        availableSlots: [],
      };
    }

    // 4. Check doctor day off
    const dayOff =
      await this.doctorDayOffRepository.getDoctorDayOffByDoctorIdAndDate(
        doctorId,
        date,
      );

    // Full day off
    if (dayOff && !dayOff.startTime && !dayOff.endTime) {
      return {
        doctorId,
        date,
        availableSlots: [],
      };
    }

    // Invalid partial day off configuration
    if (dayOff && (!dayOff.startTime || !dayOff.endTime)) {
      throw new AppError("Invalid doctor day off configuration", 500);
    }

    // 5. Get existing appointments
    const appointments =
      await this.appointmentRepository.getAppointmentsForAvailableSlots(
        doctorId,
        requestedDate,
      );

    // Convert DB time to minutes
    const toMinutes = (time: Date): number => {
      return time.getUTCHours() * 60 + time.getUTCMinutes();
    };

    // Convert minutes to HH:mm
    const toTimeString = (minutes: number): string => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;

      return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
    };

    // 6. Prepare existing appointment intervals
    const bookedIntervals = appointments.map((appointment) => ({
      start: toMinutes(appointment.startTime),
      end: toMinutes(appointment.endTime),
    }));

    // 7. Prepare partial day off interval
    const dayOffInterval =
      dayOff?.startTime && dayOff?.endTime
        ? {
            start: toMinutes(dayOff.startTime),
            end: toMinutes(dayOff.endTime),
          }
        : null;

    // 8. Get current time in Egypt
    const getCurrentEgyptTime = () => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === "hour")?.value);
      const minute = Number(parts.find((p) => p.type === "minute")?.value);

      return hour * 60 + minute;
    };

    const todayInEgypt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
    }).format(new Date());

    const isToday = date === todayInEgypt;
    const currentMinutes = isToday ? getCurrentEgyptTime() : 0;

    // 9. Generate and filter available slots
    const availableSlots: AvailableSlot[] = [];

    for (const period of availability) {
      const periodStart = toMinutes(period.startTime);
      const periodEnd = toMinutes(period.endTime);

      for (
        let slotStart = periodStart;
        slotStart + sessionDuration <= periodEnd;
        slotStart += sessionDuration
      ) {
        const slotEnd = slotStart + sessionDuration;

        // Exclude past slots if requested date is today
        if (isToday && slotStart <= currentMinutes) {
          continue;
        }

        // Check existing appointments overlap
        const hasAppointmentConflict = bookedIntervals.some(
          (appointment) =>
            slotStart < appointment.end && slotEnd > appointment.start,
        );

        if (hasAppointmentConflict) {
          continue;
        }

        // Check partial day off overlap
        const hasDayOffConflict =
          dayOffInterval !== null &&
          slotStart < dayOffInterval.end &&
          slotEnd > dayOffInterval.start;

        if (hasDayOffConflict) {
          continue;
        }

        availableSlots.push({
          startTime: toTimeString(slotStart),
          endTime: toTimeString(slotEnd),
        });
      }
    }

    // 10. Remove duplicate slots and sort
    const uniqueSlots = Array.from(
      new Map(
        availableSlots.map((slot) => [
          `${slot.startTime}-${slot.endTime}`,
          slot,
        ]),
      ).values(),
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    return {
      doctorId,
      date,
      availableSlots: uniqueSlots,
    };
  }
}
