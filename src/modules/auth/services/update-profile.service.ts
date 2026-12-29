import type { User } from "modules/users/domain/user.js";
import type { IAuthRepository } from "../repository/auth-repository.js";
import type { UpdateProfileDTO } from "../dto/update-user.dto.js";

export class UpdateProfileService {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(userId: string, updatedData: UpdateProfileDTO): Promise<User> {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }


    const updatedUser = await this.authRepository.updateProfile(
      userId,
      updatedData,
    );

    return updatedUser;
  }
}
