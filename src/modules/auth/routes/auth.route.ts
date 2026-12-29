import express from "express";
import type { Request, Response } from "express";
import { validate } from "../../../middlewares/validate-zod.js";
import { registerUserSchema } from "../dto/register-user.dto.js";
import { updateProfileSchema } from "../dto/update-user.dto.js";
import {
  authRepository,
  MakeLoginController,
  MakeLogoutController,
  MakeProfileController,
  MakeRefreshTokenController,
  MakeRegisterController,
  MakeUpdateProfileController,
} from "../design/factory-auth-route.js";
import { protectAuth } from "middlewares/protectAuth.js";
import { asyncHandler } from "middlewares/async-handler.js";
const router = express.Router();

const registerController = MakeRegisterController();
const loginController = MakeLoginController();
const profileController = MakeProfileController();
const refreshTokenController = MakeRefreshTokenController();
const logoutController = MakeLogoutController();
const updateProfileController = MakeUpdateProfileController();

router.post(
  "/register",
  validate(registerUserSchema, "body"),
  asyncHandler(registerController.handle),
);

router.post("/login", asyncHandler(loginController.handle));

router.post("/refresh-token", asyncHandler(refreshTokenController.handle));

router.delete(
  "/logout",
  protectAuth(authRepository),
  asyncHandler(logoutController.handle),
);

router.get(
  "/profile",
  protectAuth(authRepository),
  asyncHandler(profileController.handle),
);

router.put(
  "/profile",
  protectAuth(authRepository),
  validate(updateProfileSchema, "body"),
  asyncHandler(updateProfileController.handle),
);

export { router as authRoutes };
