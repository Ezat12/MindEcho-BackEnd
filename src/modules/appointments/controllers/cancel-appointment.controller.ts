import type { Request, Response } from "express";
import type { CancelAppointmentService } from "../services/cancel-appointment.service.js";

export class CancelAppointmentController {
  constructor(
    private readonly cancelAppointmentService: CancelAppointmentService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.cancelAppointmentService.execute(
      req.user.id,
      req.user.role,
      String(req.params.id),
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
