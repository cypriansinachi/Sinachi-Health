import { parseJson } from '../common/json';
import type { User } from '../generated/prisma/client';
import type { AuthUser, Profile, Role } from './auth.types';

export function toAuthUser(user: User): AuthUser {
  const profiles = parseJson<Profile[]>(user.personas, []);
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as Role,
    personas: profiles.map((p) => p.persona),
    initials: user.initials,
    avatarUrl: user.avatarUrl,
    profiles,
  };
}
