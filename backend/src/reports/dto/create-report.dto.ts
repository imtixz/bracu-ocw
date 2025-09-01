import { IsString, MinLength } from 'class-validator';

export class CreateReportDto {
  @IsString()
  @MinLength(1, { message: 'Material ID is required' })
  materialId: string;

  @IsString()
  @MinLength(10, { message: 'Reason must be at least 10 characters' })
  reason: string;
}