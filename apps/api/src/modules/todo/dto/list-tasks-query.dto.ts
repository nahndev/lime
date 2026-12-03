import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class ListTasksQueryDto {
  @ApiPropertyOptional({
    format: 'date-time',
    description: 'Range start (inclusive): keep tasks whose deadline, created or completed date is on or after it. Incomplete tasks are always kept.',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'Range end (exclusive).' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
