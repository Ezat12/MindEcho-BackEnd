import z from "zod";
import { UpdateUserSchema } from "../../users/dto/update-user.dto.js";

export const updateProfileSchema = UpdateUserSchema.extend({
  id: z.string().uuid("Invalid user ID"),
});

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>;
