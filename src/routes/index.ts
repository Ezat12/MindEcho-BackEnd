import { Router } from "express";

import { userRoutes } from "../modules/users/routes/user.routes.js";
import { authRoutes } from "../modules/auth/routes/auth.route.js";
import { journalsRoutes } from "../modules/journals/routes/journals.route.js";
import { moodsRoutes } from "../modules/mood/routes/mood.route.js";
import { categoryLibraryRoutes } from "../modules/category-library/routes/category-library.route.js";
import { libraryRoutes } from "../modules/library/routes/index.route.js";
import { specializationsRoutes } from "../modules/specializations/routes/specialization.route.js";
import { doctorsRoutes } from "../modules/doctors/routes/doctor.route.js";
import { doctorSpecializationRoutes } from "../modules/doctor-specialization/routes/doctor-specialization.route.js";
import { doctorAvailabilityRoutes } from "../modules/doctor-availability/routes/doctor-availability.route.js";
import { doctorDayOffRoutes } from "../modules/doctor-day-off/routes/doctor-day-off.route.js";
import { appointmentsRoutes } from "../modules/appointments/routes/appointment.routes.js";

const router = Router();

router.use("/users", userRoutes);

router.use("/auth", authRoutes);

router.use("/moods", moodsRoutes);

router.use("/journals", journalsRoutes);

router.use("/category-library", categoryLibraryRoutes);

router.use("/library", libraryRoutes);

router.use("/specializations", specializationsRoutes);

router.use("/doctors", doctorsRoutes);

router.use("/doctor-specializations", doctorSpecializationRoutes);

router.use("/doctor-availability", doctorAvailabilityRoutes);

router.use("/doctor-day-offs", doctorDayOffRoutes);

router.use("/appointments", appointmentsRoutes);

export { router };
