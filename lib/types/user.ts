import type { UserRole } from "@/lib/constants/roles";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

/** User list endpoints return lean MongoDB records, which use `_id` instead of auth's `id`. */
export interface UserRecord extends Omit<User, "id"> {
  _id: string;
}
