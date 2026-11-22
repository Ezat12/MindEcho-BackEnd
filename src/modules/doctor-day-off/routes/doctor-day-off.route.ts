import express from "express";

import {
  MakeCreateDoctorDayOffController,
  MakeDeleteDoctorDayOffController,
  MakeGetAllDoctorDayOffController,
  MakeGetDoctorDayOffByIdController,
  MakeGetMyDoctorDayOffController,
  MakeUpdateDoctorDayOffController,
} from "../design/factory-doctor-day-off.js";

import { protectAuth } from "middlewares/protectAuth.js";
import { allowedTo } from "middlewares/allowedTo.js";
import { validate } from "middlewares/validate-zod.js";
import { PrismaAuthRepository } from "modules/auth/repository/prisma-repository.js";

import { createDoctorDayOffSchema } from "../dto/create-doctor-day-off.schema.js";
import { updateDoctorDayOffSchema } from "../dto/update-doctor-day-off.schema.js";
import { doctorIdParamSchema } from "modules/doctor-specialization/dto/id-params.schema.js";
import { doctorDayOffIdParamSchema } from "../dto/id-params.schema.js";

const routerDoctorDayOff = express.Router();

const createDoctorDayOffController = MakeCreateDoctorDayOffController();

const getAllDoctorDayOffController = MakeGetAllDoctorDayOffController();

const getDoctorDayOffByIdController = MakeGetDoctorDayOffByIdController();

const updateDoctorDayOffController = MakeUpdateDoctorDayOffController();

const deleteDoctorDayOffController = MakeDeleteDoctorDayOffController();

const getMyDoctorDayOffController = MakeGetMyDoctorDayOffController();

const prismaAuthRepository = new PrismaAuthRepository();

routerDoctorDayOff.post(
  "/",
  protectAuth(prismaAuthRepository),
  allowedTo(["ADMIN", "DOCTOR"]),
  validate(createDoctorDayOffSchema),
  createDoctorDayOffController.handle,
);

routerDoctorDayOff.get(
  "/doctor/:doctorId",
  protectAuth(prismaAuthRepository),
  validate(doctorIdParamSchema, "params"),
  getAllDoctorDayOffController.handle,
);

routerDoctorDayOff.get(
  "/my-day-offs",
  protectAuth(prismaAuthRepository),
  allowedTo(["DOCTOR"]),
  getMyDoctorDayOffController.handle,
);

routerDoctorDayOff.get(
  "/:doctorDayOffId",
  protectAuth(prismaAuthRepository),
  validate(doctorDayOffIdParamSchema, "params"),
  getDoctorDayOffByIdController.handle,
);

routerDoctorDayOff.put(
  "/:doctorDayOffId",
  protectAuth(prismaAuthRepository),
  allowedTo(["ADMIN", "DOCTOR"]),
  validate(updateDoctorDayOffSchema, "body"),
  validate(doctorDayOffIdParamSchema, "params"),
  updateDoctorDayOffController.handle,
);

routerDoctorDayOff.delete(
  "/:doctorDayOffId",
  protectAuth(prismaAuthRepository),
  allowedTo(["ADMIN", "DOCTOR"]),
  validate(doctorDayOffIdParamSchema, "params"),
  deleteDoctorDayOffController.handle,
);

export { routerDoctorDayOff as doctorDayOffRoutes };
