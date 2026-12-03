import { Injectable } from '@nestjs/common';
import type { Task } from '../../generated/prisma/client';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import type { UpdateTaskDto } from './dto/update-task.dto';
import { InvalidDateRangeException, TaskNotFoundException } from './todo.errors';
import { TodoRepository } from './todo.repository';

@Injectable()
export class TodoService {
  constructor(private readonly todoRepository: TodoRepository) {}

  async findAll(query: ListTasksQueryDto) {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    if (from && to && from >= to) {
      throw new InvalidDateRangeException();
    }
    return this.todoRepository.findAll({ from, to });
  }

  create(dto: CreateTaskDto) {
    return this.todoRepository.create({
      title: dto.title.trim(),
      deadline: dto.deadline ? new Date(dto.deadline) : null,
    });
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findById(id);
    return this.todoRepository.update(id, { completedAt: dto.isCompleted ? new Date() : null });
  }

  async delete(id: string) {
    await this.findById(id);
    await this.todoRepository.delete(id);
  }

  private async findById(id: string): Promise<Task> {
    const task = await this.todoRepository.findById(id);
    if (!task) {
      throw new TaskNotFoundException();
    }
    return task;
  }
}
