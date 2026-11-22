import type { Request, Response } from "express";
import type { GetMyDoctorDayOffService } from "../services/get-my-doctor-day-off.service.js";

export class GetMyDoctorDayOffController {
  constructor(
    private readonly getMyDoctorDayOffService: GetMyDoctorDayOffService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const userId = req.user.id;

    const doctorDayOffs = await this.getMyDoctorDayOffService.execute(
      String(userId),
    );

    res.status(200).json({ status: "success", data: doctorDayOffs });
  }
}
