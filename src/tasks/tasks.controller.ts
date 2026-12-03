import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './task.interface.js';
import { TasksService } from './tasks.service.js';

interface AuthenticatedRequest {
  user?: {
    id?: string;
    sub?: string;
    userId?: string;
    role?: string;
  };
}

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  private extractUserId(req: AuthenticatedRequest): string {
    return req.user?.id ?? req.user?.userId ?? req.user?.sub ?? 'anonymous-user';
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateTaskDto): Task {
    return this.tasksService.create(this.extractUserId(req), dto);
  }

  @Get()
  findMine(@Req() req: AuthenticatedRequest): Task[] {
    return this.tasksService.findAllByUser(this.extractUserId(req));
  }

  @Get('all')
  findAll(): Task[] {
    return this.tasksService.findAll();
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string): Task {
    return this.tasksService.findOne(this.extractUserId(req), id);
  }

  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Task {
    return this.tasksService.update(this.extractUserId(req), id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): { deleted: boolean; id: string } {
    return this.tasksService.remove(this.extractUserId(req), id);
  }
}
