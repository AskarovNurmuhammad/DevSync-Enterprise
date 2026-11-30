import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import 'reflect-metadata';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SystemRole } from '@prisma/client';
import { RolesGuard } from '../src/auth/guards/roles.guard';

describe('RolesGuard (RBAC)', () => {
  const createMockContext = (user: any, requiredRoles?: SystemRole[]) => {
    const reflector = {
      getAllAndOverride: () => requiredRoles,
    } as unknown as Reflector;

    const context: any = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    };

    return { guard: new RolesGuard(reflector), context };
  };

  it('allows access when no roles are required', () => {
    const { guard, context } = createMockContext({ systemRole: SystemRole.USER }, undefined);
    assert.equal(guard.canActivate(context), true);
  });

  it('allows access when user has matching role', () => {
    const { guard, context } = createMockContext(
      { systemRole: SystemRole.SUPER_ADMIN },
      [SystemRole.SUPER_ADMIN],
    );
    assert.equal(guard.canActivate(context), true);
  });

  it('throws ForbiddenException when user lacks required role', () => {
    const { guard, context } = createMockContext(
      { systemRole: SystemRole.USER },
      [SystemRole.SUPER_ADMIN],
    );
    assert.throws(() => guard.canActivate(context), ForbiddenException);
  });
});
