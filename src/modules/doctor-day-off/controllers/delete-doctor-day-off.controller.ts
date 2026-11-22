import type { Request, Response } from "express";
import type { DeleteDoctorDayOffService } from "../services/delete-doctor-day-off.service.js";

export class DeleteDoctorDayOffController {
  constructor(
    private readonly deleteDoctorDayOffService: DeleteDoctorDayOffService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const { doctorDayOffId } = req.params;

    await this.deleteDoctorDayOffService.execute(
      String(doctorDayOffId),
      req.user.id,
      req.user.role,
    );

    res.status(200).json({
      status: "success",
      message: "Doctor day off deleted successfully",
    });
  }
}
