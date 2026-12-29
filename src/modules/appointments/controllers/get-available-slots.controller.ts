import type { Request, Response, NextFunction } from "express";
import type { GetAvailableSlotsService } from "../services/get-available-slots.service.js";

export class GetAvailableSlotsController {
  constructor(
    private readonly getAvailableSlotsService: GetAvailableSlotsService,
  ) {}

  handle = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const query = res.locals.query;

      const result = await this.getAvailableSlotsService.execute(query);

      res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
