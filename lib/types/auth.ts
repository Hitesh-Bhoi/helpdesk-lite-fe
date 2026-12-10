import type { User } from "@/lib/types/user";

/** Payload exposed by the same-origin session login route; the JWT stays HttpOnly. */
export interface AuthLoginResponse {
  user: User;
}

export interface AuthProfileResponse {
  user: User;
}

/** Raw backend login payload, used only at the server-side proxy boundary. */
export interface BackendLoginResponse {
  accessToken: string;
  user: User;
}
