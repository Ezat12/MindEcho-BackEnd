import type { Request, Response } from "express";

import type { CreateDoctorDayOffService } from "../services/create-doctor-day-off.service.js";

export class CreateDoctorDayOffController {
  constructor(
    private readonly createDoctorDayOffService: CreateDoctorDayOffService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const data = res.locals.body;

    const userId = req.user.id;
    const role = req.user.role;

    const createdDayOff = await this.createDoctorDayOffService.execute(
      data,
      userId,
      role,
    );

    res.status(201).json({ status: "success", data: createdDayOff });
  }
}
