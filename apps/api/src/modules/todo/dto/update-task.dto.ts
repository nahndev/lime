import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateTaskDto {
  @ApiProperty()
  @IsBoolean()
  isCompleted!: boolean;
}
