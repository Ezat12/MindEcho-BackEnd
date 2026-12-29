import type { Request, Response } from "express";
import type { CreateAppointmentService } from "../services/create-appointment.service.js";
import type { CreateAppointmentDTO } from "../dto/create-appointment-dto.js";

export class CreateAppointmentController {
  constructor(
    private readonly createAppointmentService: CreateAppointmentService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.createAppointmentService.execute(
      req.user.id,
      res.locals.body as CreateAppointmentDTO,
    );

    return res.status(201).json({
      status: "success",
      data: result,
    });
  }
}
