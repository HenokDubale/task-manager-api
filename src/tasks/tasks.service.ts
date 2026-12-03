import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './task.interface.js';

@Injectable()
export class TasksService {
  private readonly tasks: Task[] = [];

  create(userId: string, dto: CreateTaskDto): Task {
    const now = new Date();
    const task: Task = {
      id: randomUUID(),
      userId,
      title: dto.title.trim(),
      description: dto.description?.trim(),
      status: dto.status ?? 'TODO',
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.push(task);
    return task;
  }

  findAllByUser(userId: string): Task[] {
    return this.tasks.filter((task) => task.userId === userId);
  }

  findAll(): Task[] {
    return [...this.tasks];
  }

  findOne(userId: string, id: string): Task {
    const task = this.tasks.find((item) => item.id === id);
    if (!task || task.userId !== userId) {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }
    return task;
  }

  update(userId: string, id: string, dto: UpdateTaskDto): Task {
    const task = this.findOne(userId, id);

    if (dto.title !== undefined) {
      task.title = dto.title.trim();
    }
    if (dto.description !== undefined) {
      task.description = dto.description.trim();
    }
    if (dto.status !== undefined) {
      task.status = dto.status;
    }
    task.updatedAt = new Date();

    return task;
  }

  remove(userId: string, id: string): { deleted: boolean; id: string } {
    const index = this.tasks.findIndex((item) => item.id === id);
    if (index === -1 || this.tasks[index].userId !== userId) {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }

    this.tasks.splice(index, 1);
    return { deleted: true, id };
  }
}
