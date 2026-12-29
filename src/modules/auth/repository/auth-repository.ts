import type { User } from "../../users/domain/user.js";
import type { RegisterUserDTO } from "../dto/register-user.dto.js";
import type { UpdateProfileDTO } from "../dto/update-user.dto.js";

export interface IAuthRepository {
  findByEmail: (email: string) => Promise<User | null>;
  findById: (id: string) => Promise<User | null>;
  register: (user: RegisterUserDTO) => Promise<User>;
  updateProfile: (userId: string, updatedData: UpdateProfileDTO) => Promise<User>;
}
