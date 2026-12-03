import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { MAX_TASK_TITLE_LENGTH } from '../todo.constants';

export class CreateTaskDto {
  @ApiProperty({ maxLength: MAX_TASK_TITLE_LENGTH, example: 'Send report' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TASK_TITLE_LENGTH)
  title!: string;

  @ApiPropertyOptional({ format: 'date-time', example: '2026-12-04T09:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  deadline?: string;
}
