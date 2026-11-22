import { CreateDoctorDayOffController } from "../controllers/create-doctor-day-off.controller.js";
import { DeleteDoctorDayOffController } from "../controllers/delete-doctor-day-off.controller.js";
import { GetAllDoctorDayOffController } from "../controllers/get-all-doctor-day-off.controller.js";
import { GetDoctorDayOffByIdController } from "../controllers/get-doctor-day-off-byId.controller.js";
import { UpdateDoctorDayOffController } from "../controllers/update-doctor-day-off.controller.js";
import { GetMyDoctorDayOffController } from "../controllers/get-my-doctor-day-off.controller.js";

import { PrismaDoctorDayOffRepository } from "../repository/prisma-doctor-day-off.js";
import { PrismaDoctorRepository } from "../../doctors/repository/prisma.repository.js";

import { CreateDoctorDayOffService } from "../services/create-doctor-day-off.service.js";
import { DeleteDoctorDayOffService } from "../services/delete-doctor-day-off.service.js";
import { GetAllDoctorDayOffService } from "../services/get-all-doctor-day-off.service.js";
import { GetDoctorDayOffByIdService } from "../services/get-doctor-day-off-byId.service.js";
import { UpdateDoctorDayOffService } from "../services/update-doctor-day-off.service.js";
import { GetMyDoctorDayOffService } from "../services/get-my-doctor-day-off.service.js";

const doctorDayOffRepository = new PrismaDoctorDayOffRepository();

const doctorRepository = new PrismaDoctorRepository();

export const MakeCreateDoctorDayOffController = () => {
  const service = new CreateDoctorDayOffService(
    doctorDayOffRepository,
    doctorRepository,
  );

  return new CreateDoctorDayOffController(service);
};

export const MakeGetAllDoctorDayOffController = () => {
  const service = new GetAllDoctorDayOffService(
    doctorDayOffRepository,
    doctorRepository,
  );

  return new GetAllDoctorDayOffController(service);
};

export const MakeGetDoctorDayOffByIdController = () => {
  const service = new GetDoctorDayOffByIdService(doctorDayOffRepository);

  return new GetDoctorDayOffByIdController(service);
};

export const MakeGetMyDoctorDayOffController = () => {
  const service = new GetMyDoctorDayOffService(
    doctorDayOffRepository,
    doctorRepository,
  );

  return new GetMyDoctorDayOffController(service);
};

export const MakeUpdateDoctorDayOffController = () => {
  const service = new UpdateDoctorDayOffService(
    doctorDayOffRepository,
    doctorRepository,
  );

  return new UpdateDoctorDayOffController(service);
};

export const MakeDeleteDoctorDayOffController = () => {
  const service = new DeleteDoctorDayOffService(
    doctorDayOffRepository,
    doctorRepository,
  );

  return new DeleteDoctorDayOffController(service);
};
