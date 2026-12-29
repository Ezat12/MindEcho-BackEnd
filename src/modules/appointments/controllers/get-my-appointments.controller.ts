import type { Request, Response } from "express";
import type { GetMyAppointmentsService } from "../services/get-myAppointment.service.js";
import type { GetMyAppointmentsDTO } from "../dto/get-my-appointments.dto.js";

export class GetMyAppointmentsController {
  constructor(
    private readonly getMyAppointmentsService: GetMyAppointmentsService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.getMyAppointmentsService.execute(
      req.user.id,
      res.locals.query as unknown as GetMyAppointmentsDTO,
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
