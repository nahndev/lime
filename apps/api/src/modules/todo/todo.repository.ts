import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type TaskListFilter = {
  from?: Date;
  to?: Date;
};

@Injectable()
export class TodoRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll({ from, to }: TaskListFilter) {
    const range = from || to ? { gte: from, lt: to } : null;
    const where: Prisma.TaskWhereInput = range
      ? {
          OR: [
            { deadline: range },
            { createdAt: range },
            { completedAt: range },
            { completedAt: null },
          ],
        }
      : {};

    return this.prisma.task.findMany({
      where,
      orderBy: [{ deadline: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }],
    });
  }

  findById(id: string) {
    return this.prisma.task.findUnique({ where: { id } });
  }

  create(data: Prisma.TaskCreateInput) {
    return this.prisma.task.create({ data });
  }

  update(id: string, data: Prisma.TaskUpdateInput) {
    return this.prisma.task.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }
}
