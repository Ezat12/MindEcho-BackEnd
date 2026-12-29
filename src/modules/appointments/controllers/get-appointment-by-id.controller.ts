import type { Request, Response } from "express";
import type { GetAppointmentByIdService } from "../services/get-appointment-byId.service.js";

export class GetAppointmentByIdController {
  constructor(
    private readonly getAppointmentByIdService: GetAppointmentByIdService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.getAppointmentByIdService.execute(
      String(req.params.id),
      req.user.id,
      req.user.role,
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
