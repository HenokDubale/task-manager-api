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
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './task.interface.js';
import { TasksService } from './tasks.service.js';

interface AuthenticatedRequest {
  user: {
    id: string;
    role: string;
  };
}

// JwtAuthGuard must run first so RolesGuard can read req.user.
@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateTaskDto): Task {
    return this.tasksService.create(req.user.id, dto);
  }

  @Get()
  findMine(@Req() req: AuthenticatedRequest): Task[] {
    return this.tasksService.findAllByUser(req.user.id);
  }

  // Must stay above ':id', otherwise "all" is treated as a task id.
  @Get('all')
  @Roles('STAFF')
  findAll(): Task[] {
    return this.tasksService.findAll();
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string): Task {
    return this.tasksService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Task {
    return this.tasksService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): { deleted: boolean; id: string } {
    return this.tasksService.remove(req.user.id, id);
  }
}
