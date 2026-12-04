import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';

function makeGuard(requiredRoles: string[] | undefined): RolesGuard {
  const reflector = {
    getAllAndOverride: () => requiredRoles,
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

function makeContext(user?: { role?: string }): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('allows any user when the route has no @Roles()', () => {
    const guard = makeGuard(undefined);
    assert.equal(guard.canActivate(makeContext({ role: 'USER' })), true);
  });

  it('allows STAFF on a staff-only route', () => {
    const guard = makeGuard(['STAFF']);
    assert.equal(guard.canActivate(makeContext({ role: 'STAFF' })), true);
  });

  it('rejects a USER on a staff-only route with 403', () => {
    const guard = makeGuard(['STAFF']);
    assert.throws(() => guard.canActivate(makeContext({ role: 'USER' })), ForbiddenException);
  });

  it('rejects a request with no user on a staff-only route', () => {
    const guard = makeGuard(['STAFF']);
    assert.throws(() => guard.canActivate(makeContext(undefined)), ForbiddenException);
  });
});
