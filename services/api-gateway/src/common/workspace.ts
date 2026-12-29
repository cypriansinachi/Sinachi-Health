import { ForbiddenException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';

/** apps/client/lib/mocks/appointments-board.ts `BoardMode` */
export type BoardMode = 'patient' | 'doctor';
export const BOARD_MODES: readonly BoardMode[] = ['patient', 'doctor'];

/** A user may act as a patient/doctor if that is their role or one of their workspaces (personas). */
export function canUseMode(user: AuthUser, mode: BoardMode): boolean {
  return user.role === mode || user.personas.includes(mode);
}

export function assertCanUseMode(user: AuthUser, mode: BoardMode): void {
  if (!canUseMode(user, mode)) {
    throw new ForbiddenException(`Your account has no ${mode} workspace`);
  }
}
