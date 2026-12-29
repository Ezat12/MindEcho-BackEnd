import { PrismaDoctorRepository } from "../../doctors/repository/prisma.repository.js";
import { PrismaAppointmentRepository } from "../repository/prisma-appointment-repo.js";
import { PrismaDoctorAvailabilityRepository } from "modules/doctor-availability/repository/prisma-doctor-availability.js";
import { PrismaDoctorDayOffRepository } from "modules/doctor-day-off/repository/prisma-doctor-day-off.js";

import { CreateAppointmentController } from "../controllers/create-appointment.controller.js";
import { UpdateAppointmentController } from "../controllers/update-appointment.controller.js";
import { CancelAppointmentController } from "../controllers/cancel-appointment.controller.js";
import { GetMyAppointmentsController } from "../controllers/get-my-appointments.controller.js";
import { GetDoctorAppointmentsController } from "../controllers/get-doctor-appointments.controller.js";
import { GetAppointmentByIdController } from "../controllers/get-appointment-by-id.controller.js";
import { GetAllAppointmentsController } from "../controllers/get-all-appointments.controller.js";
import { GetAvailableSlotsController } from "../controllers/get-available-slots.controller.js";

import { CreateAppointmentService } from "../services/create-appointment.service.js";
import { UpdateAppointmentService } from "../services/update-appointment.service.js";
import { CancelAppointmentService } from "../services/cancel-appointment.service.js";
import { GetMyAppointmentsService } from "../services/get-myAppointment.service.js";
import { GetDoctorAppointmentsService } from "../services/get-doctor-appointment.service.js";
import { GetAppointmentByIdService } from "../services/get-appointment-byId.service.js";
import { GetAllAppointmentsService } from "../services/get-all-appointments.service.js";
import { GetAvailableSlotsService } from "../services/get-available-slots.service.js";

const appointmentRepository = new PrismaAppointmentRepository();
const doctorRepository = new PrismaDoctorRepository();
const doctorAvailabilityRepository = new PrismaDoctorAvailabilityRepository();
const doctorDayOffRepository = new PrismaDoctorDayOffRepository();

export const MakeCreateAppointmentController = () => {
  const service = new CreateAppointmentService(
    appointmentRepository,
    doctorRepository,
    doctorAvailabilityRepository,
    doctorDayOffRepository,
  );

  return new CreateAppointmentController(service);
};

export const MakeUpdateAppointmentController = () => {
  const service = new UpdateAppointmentService(
    appointmentRepository,
    doctorRepository,
  );

  return new UpdateAppointmentController(service);
};

export const MakeCancelAppointmentController = () => {
  const service = new CancelAppointmentService(appointmentRepository);

  return new CancelAppointmentController(service);
};

export const MakeGetMyAppointmentsController = () => {
  const service = new GetMyAppointmentsService(appointmentRepository);

  return new GetMyAppointmentsController(service);
};

export const MakeGetDoctorAppointmentsController = () => {
  const service = new GetDoctorAppointmentsService(
    appointmentRepository,
    doctorRepository,
  );

  return new GetDoctorAppointmentsController(service);
};

export const MakeGetAppointmentByIdController = () => {
  const service = new GetAppointmentByIdService(
    appointmentRepository,
    doctorRepository,
  );

  return new GetAppointmentByIdController(service);
};

export const MakeGetAllAppointmentsController = () => {
  const service = new GetAllAppointmentsService(appointmentRepository);

  return new GetAllAppointmentsController(service);
};

export const MakeGetAvailableSlotsController = () => {
  const service = new GetAvailableSlotsService(
    appointmentRepository,
    doctorRepository,
    doctorAvailabilityRepository,
    doctorDayOffRepository,
  );

  return new GetAvailableSlotsController(service);
};