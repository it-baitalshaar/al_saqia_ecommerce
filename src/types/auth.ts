/**
 * Authentication types and NextAuth module augmentation.
 * Extends default NextAuth types to include user ID and role on session/JWT.
 */

import type { TUserRole } from "@/lib/constants";

// --- App-level auth types ---

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: TUserRole;
}

// --- NextAuth module augmentation ---
// Adds `id` and `role` to session.user and JWT token.

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: TUserRole;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    role: TUserRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: TUserRole;
  }
}
