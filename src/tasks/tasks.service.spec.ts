import assert from 'node:assert/strict';
import { describe, beforeEach, it } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    service = new TasksService();
  });

  it('creates, retrieves, updates, and deletes a task for its owner', () => {
    const created = service.create('user-1', {
      title: '  Write TasksModule tests  ',
      description: '  Cover CRUD and ownership  ',
    });

    assert.ok(created.id);
    assert.equal(created.userId, 'user-1');
    assert.equal(created.title, 'Write TasksModule tests');
    assert.equal(created.description, 'Cover CRUD and ownership');
    assert.equal(created.status, 'TODO');
    assert.ok(created.createdAt instanceof Date);
    assert.ok(created.updatedAt instanceof Date);

    const mine = service.findAllByUser('user-1');
    assert.equal(mine.length, 1);
    assert.equal(mine[0].id, created.id);

    const fetched = service.findOne('user-1', created.id);
    assert.equal(fetched.title, 'Write TasksModule tests');

    const updated = service.update('user-1', created.id, {
      status: 'DONE',
      title: 'Finished TasksModule tests',
    });
    assert.equal(updated.status, 'DONE');
    assert.equal(updated.title, 'Finished TasksModule tests');

    const removed = service.remove('user-1', created.id);
    assert.deepEqual(removed, { deleted: true, id: created.id });
    assert.equal(service.findAllByUser('user-1').length, 0);
  });

  it('isolates user tasks and throws NotFoundException (404) for other users or missing IDs', () => {
    const user1Task = service.create('user-1', { title: 'User 1 Private Task' });
    service.create('user-2', { title: 'User 2 Task' });

    assert.equal(service.findAllByUser('user-1').length, 1);
    assert.equal(service.findAllByUser('user-2').length, 1);

    // Other user reading, updating, or deleting user-1's task -> NotFoundException (HTTP 404)
    assert.throws(() => service.findOne('user-2', user1Task.id), NotFoundException);
    assert.throws(
      () => service.update('user-2', user1Task.id, { title: 'Hijacked' }),
      NotFoundException,
    );
    assert.throws(() => service.remove('user-2', user1Task.id), NotFoundException);

    // Nonexistent ID -> NotFoundException (HTTP 404)
    assert.throws(() => service.findOne('user-1', 'nonexistent-id'), NotFoundException);
    assert.throws(
      () => service.update('user-1', 'nonexistent-id', { status: 'DONE' }),
      NotFoundException,
    );
    assert.throws(() => service.remove('user-1', 'nonexistent-id'), NotFoundException);
  });

  it('returns all tasks across users for staff retrieval', () => {
    service.create('user-1', { title: 'Task A' });
    service.create('user-2', { title: 'Task B' });

    const allTasks = service.findAll();
    assert.equal(allTasks.length, 2);
  });
});
