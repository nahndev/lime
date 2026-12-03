import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { TodoModule } from './modules/todo/todo.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, HealthModule, TodoModule],
})
export class AppModule {}
