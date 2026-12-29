import type { Request, Response } from "express";
import type { GetDoctorAppointmentsService } from "../services/get-doctor-appointment.service.js";
import type { GetDoctorAppointmentsDTO } from "../dto/get-doctor-appointment.dto.js";

export class GetDoctorAppointmentsController {
  constructor(
    private readonly getDoctorAppointmentsService: GetDoctorAppointmentsService,
  ) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const result = await this.getDoctorAppointmentsService.execute(
      req.user.id,
      res.locals.query as unknown as GetDoctorAppointmentsDTO,
    );

    return res.status(200).json({
      status: "success",
      data: result,
    });
  }
}
