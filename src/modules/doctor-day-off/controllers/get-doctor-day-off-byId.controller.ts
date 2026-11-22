import type { Request, Response } from "express";
import type { GetDoctorDayOffByIdService } from "../services/get-doctor-day-off-byId.service.js";

export class GetDoctorDayOffByIdController {
  constructor(
    private readonly getDoctorDayOffByIdService: GetDoctorDayOffByIdService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const { doctorDayOffId } = req.params;

    const doctorDayOff = await this.getDoctorDayOffByIdService.execute(
      String(doctorDayOffId),
    );

    res.status(200).json({ status: "success", data: doctorDayOff });
  }
}
