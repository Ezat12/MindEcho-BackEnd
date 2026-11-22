import type { Request, Response } from "express";

import type { GetAllDoctorDayOffService } from "../services/get-all-doctor-day-off.service.js";

export class GetAllDoctorDayOffController {
  constructor(
    private readonly getAllDoctorDayOffService: GetAllDoctorDayOffService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const doctorId = req.params.doctorId;

    const doctorDayOffs = await this.getAllDoctorDayOffService.execute(
      String(doctorId),
    );

    res.status(200).json({ status: "success", data: doctorDayOffs });
  }
}
