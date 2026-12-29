import type { Request, Response } from "express";
import type { GetAllAppointmentsService } from "../services/get-all-appointments.service.js";
import type { GetAllAppointmentsDTO } from "../dto/get-all-appointments.dto.js";

export class GetAllAppointmentsController {
  constructor(
    private readonly getAllAppointmentsService: GetAllAppointmentsService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.getAllAppointmentsService.execute(
      res.locals.query as GetAllAppointmentsDTO,
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
