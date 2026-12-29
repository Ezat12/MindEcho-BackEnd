import type { Request, Response } from "express";
import type { UpdateProfileService } from "../services/update-profile.service.js";
import type { User } from "modules/users/domain/user.js";
import type { UpdateProfileDTO } from "../dto/update-user.dto.js";

export class UpdateProfileController {
  constructor(private readonly updateProfileService: UpdateProfileService) {
    this.handle = this.handle.bind(this);
  }

  async handle(req: Request, res: Response) {
    const userId = req.user?.id;

    const updatedData = res.locals.body as UpdateProfileDTO;

    const updatedUser = await this.updateProfileService.execute(
      userId,
      updatedData,
    );

    return res.status(200).json({ status: "success", data: updatedUser });
  }
}
