import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthUser, Role } from './auth.types';
import { ROLES_KEY } from './decorators';
import { RolesGuard } from './roles.guard';

function userWith(role: Role): AuthUser {
  return {
    id: 'u1',
    email: 'u@x.test',
    name: 'U',
    role,
    personas: [],
    initials: 'U',
    avatarUrl: null,
    profiles: [],
  };
}

function contextFor(
  user: AuthUser | undefined,
  roles: Role[] | undefined,
): ExecutionContext {
  class AdminOnly {}
  const handler = () => undefined;
  if (roles) Reflect.defineMetadata(ROLES_KEY, roles, AdminOnly);
  return {
    getHandler: () => handler,
    getClass: () => AdminOnly,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('denies a non-admin on an admin-only route', () => {
    expect(() =>
      guard.canActivate(contextFor(userWith('patient'), ['admin'])),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(contextFor(userWith('doctor'), ['admin'])),
    ).toThrow(ForbiddenException);
  });

  it('denies when no user is attached', () => {
    expect(() => guard.canActivate(contextFor(undefined, ['admin']))).toThrow(
      ForbiddenException,
    );
  });

  it('allows an admin', () => {
    expect(guard.canActivate(contextFor(userWith('admin'), ['admin']))).toBe(
      true,
    );
  });

  it('allows anyone signed in when the route has no @Roles()', () => {
    expect(guard.canActivate(contextFor(userWith('patient'), undefined))).toBe(
      true,
    );
  });
});
