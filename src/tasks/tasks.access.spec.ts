import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROLES_KEY } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { TasksController } from './tasks.controller.js';

describe('TasksController access rules', () => {
  it('requires login and runs the JWT guard before the roles guard', () => {
    const guards = Reflect.getMetadata('__guards__', TasksController) as unknown[];
    assert.deepEqual(guards, [JwtAuthGuard, RolesGuard]);
  });

  it('limits GET /tasks/all to STAFF', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, TasksController.prototype.findAll);
    assert.deepEqual(roles, ['STAFF']);
  });

  it('does not restrict the other routes by role', () => {
    for (const name of ['create', 'findMine', 'findOne', 'update', 'remove'] as const) {
      const roles = Reflect.getMetadata(ROLES_KEY, TasksController.prototype[name]);
      assert.equal(roles, undefined, `${name} should not have @Roles()`);
    }
  });
});