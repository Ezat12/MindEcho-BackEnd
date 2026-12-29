import express from "express";

import {
  MakeCreateAppointmentController,
  MakeUpdateAppointmentController,
  MakeCancelAppointmentController,
  MakeGetMyAppointmentsController,
  MakeGetDoctorAppointmentsController,
  MakeGetAppointmentByIdController,
  MakeGetAllAppointmentsController,
  MakeGetAvailableSlotsController,
} from "../design/factory-appointment-route.js";

import { protectAuth } from "middlewares/protectAuth.js";
import { allowedTo } from "middlewares/allowedTo.js";
import { validate } from "middlewares/validate-zod.js";
import { PrismaAuthRepository } from "modules/auth/repository/prisma-repository.js";

import { createAppointmentSchema } from "../dto/create-appointment-dto.js";
import { updateAppointmentSchema } from "../dto/update-appointment.dto.js";
import { getMyAppointmentsSchema } from "../dto/get-my-appointments.dto.js";
import { getDoctorAppointmentsSchema } from "../dto/get-doctor-appointment.dto.js";
import { getAllAppointmentsSchema } from "../dto/get-all-appointments.dto.js";
import { IdParamSchema } from "modules/users/dto/id-params.schema.js";
import { getAvailableSlotsSchema } from "../dto/get-available-slots.dto.js";

const routerAppointment = express.Router();

const createAppointmentController = MakeCreateAppointmentController();
const updateAppointmentController = MakeUpdateAppointmentController();
const cancelAppointmentController = MakeCancelAppointmentController();
const getMyAppointmentsController = MakeGetMyAppointmentsController();
const getDoctorAppointmentsController = MakeGetDoctorAppointmentsController();
const getAllAppointmentsController = MakeGetAllAppointmentsController();
const getAppointmentByIdController = MakeGetAppointmentByIdController();
const getAvailableSlotsController = MakeGetAvailableSlotsController();

const prismaAuthRepository = new PrismaAuthRepository();

// Create Appointment  ++
routerAppointment.post(
  "/",
  protectAuth(prismaAuthRepository),
  allowedTo(["CLIENT"]),
  validate(createAppointmentSchema, "body"),
  createAppointmentController.handle,
);

// Get My Appointments  ++
routerAppointment.get(
  "/my-appointments",
  protectAuth(prismaAuthRepository),
  allowedTo(["CLIENT"]),
  validate(getMyAppointmentsSchema, "query"),
  getMyAppointmentsController.handle,
);

// Get Doctor Appointments  ++
routerAppointment.get(
  "/doctor-appointments",
  protectAuth(prismaAuthRepository),
  allowedTo(["DOCTOR", "ADMIN"]),
  validate(getDoctorAppointmentsSchema, "query"),
  getDoctorAppointmentsController.handle,
);

// Get Available Slots  ++
routerAppointment.get(
  "/available-slots",
  protectAuth(prismaAuthRepository),
  validate(getAvailableSlotsSchema, "query"),
  getAvailableSlotsController.handle,
);

// Get All Appointments  ++
routerAppointment.get(
  "/",
  protectAuth(prismaAuthRepository),
  allowedTo(["ADMIN"]),
  validate(getAllAppointmentsSchema, "query"),
  getAllAppointmentsController.handle,
);

// Update Appointment  ++
routerAppointment.patch(
  "/:id",
  protectAuth(prismaAuthRepository),
  allowedTo(["ADMIN", "DOCTOR"]),
  validate(IdParamSchema, "params"),
  validate(updateAppointmentSchema),
  updateAppointmentController.handle,
);

// Cancel Appointment
routerAppointment.patch(
  "/:id/cancel",
  protectAuth(prismaAuthRepository),
  allowedTo(["CLIENT", "ADMIN"]),
  validate(IdParamSchema, "params"),
  cancelAppointmentController.handle,
);

// Get Appointment By ID  ++
routerAppointment.get(
  "/:id",
  protectAuth(prismaAuthRepository),
  allowedTo(["CLIENT", "DOCTOR", "ADMIN"]),
  validate(IdParamSchema, "params"),
  getAppointmentByIdController.handle,
);

export { routerAppointment as appointmentsRoutes };
