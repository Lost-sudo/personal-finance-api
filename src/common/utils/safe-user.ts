import type { User } from '../../generated/prisma/client.js';

/**
 * Safe user projection shared by auth responses and GET /users/me.
 * Never includes passwordHash, defaultCurrency, or tokens.
 */
export function toSafeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    isActive: user.isActive,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
