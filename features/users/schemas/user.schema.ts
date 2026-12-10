import { z } from "zod";
import { USER_ROLES } from "@/lib/constants/roles";

export const updateUserRoleSchema = z
  .object({
    role: z.enum(USER_ROLES),
  })
  .strict();

export const userIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid user ID");
