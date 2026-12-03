import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { MAX_TASK_TITLE_LENGTH } from '../todo.constants';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TASK_TITLE_LENGTH)
  title!: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;
}
