import assert from 'node:assert/strict';
import { describe, beforeEach, it } from 'node:test';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

describe('TasksController & DTO Validation', () => {
  let controller: TasksController;

  beforeEach(() => {
    controller = new TasksController(new TasksService());
  });

  it('handles CRUD endpoints and staff GET /tasks/all', () => {
    const reqUser1 = { user: { id: 'u-1', role: 'USER' } };
    const reqUser2 = { user: { id: 'u-2', role: 'USER' } };

    const created = controller.create(reqUser1, {
      title: 'Implement endpoint tests',
      status: 'IN_PROGRESS',
    });
    controller.create(reqUser2, { title: 'User 2 task' });

    assert.equal(controller.findMine(reqUser1).length, 1);
    assert.equal(controller.findOne(reqUser1, created.id).id, created.id);
    assert.equal(controller.findAll().length, 2);

    const patched = controller.update(reqUser1, created.id, { status: 'DONE' });
    assert.equal(patched.status, 'DONE');

    const deleted = controller.remove(reqUser1, created.id);
    assert.deepEqual(deleted, { deleted: true, id: created.id });
    assert.equal(controller.findAll().length, 1);
  });

  it('validates CreateTaskDto and UpdateTaskDto fields', async () => {
    const invalidCreate = plainToInstance(CreateTaskDto, {
      title: '',
      status: 'INVALID_STATUS',
    });
    const createErrors = await validate(invalidCreate);
    assert.ok(createErrors.length > 0);

    const validCreate = plainToInstance(CreateTaskDto, {
      title: 'Valid Task',
      description: 'Optional notes',
      status: 'TODO',
    });
    assert.equal((await validate(validCreate)).length, 0);

    const invalidUpdate = plainToInstance(UpdateTaskDto, {
      title: '',
      status: 'NOT_A_STATUS',
    });
    assert.ok((await validate(invalidUpdate)).length > 0);

    const validPartialUpdate = plainToInstance(UpdateTaskDto, {
      status: 'DONE',
    });
    assert.equal((await validate(validPartialUpdate)).length, 0);
  });
});
