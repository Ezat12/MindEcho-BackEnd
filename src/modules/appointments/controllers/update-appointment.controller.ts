import type { Request, Response } from "express";
import type { UpdateAppointmentService } from "../services/update-appointment.service.js";
import type { UpdateAppointmentDTO } from "../dto/update-appointment.dto.js";

export class UpdateAppointmentController {
  constructor(
    private readonly updateAppointmentService: UpdateAppointmentService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.updateAppointmentService.execute(
      req.user.id,
      req.user.role,
      String(req.params.id),
      (res.locals.body as UpdateAppointmentDTO).status,
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
