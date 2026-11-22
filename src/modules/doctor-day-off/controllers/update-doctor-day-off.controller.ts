import type { Request, Response } from "express";

import type { UpdateDoctorDayOffService } from "../services/update-doctor-day-off.service.js";

export class UpdateDoctorDayOffController {
  constructor(
    private readonly updateDoctorDayOffService: UpdateDoctorDayOffService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const data = res.locals.body;
    const { doctorDayOffId } = req.params;
    const userId = req.user.id;
    const role = req.user.role;

    const updatedDayOff = await this.updateDoctorDayOffService.execute(
      String(doctorDayOffId),
      data,
      userId,
      role,
    );

    res.status(200).json({
      status: "success",
      message: "Doctor day off updated successfully",
      data: updatedDayOff,
    });
  }
}
