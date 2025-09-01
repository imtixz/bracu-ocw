import { IsString, IsEnum, IsOptional, MinLength } from 'class-validator';

export class UpdateReportDto {
  @IsOptional()
  @IsEnum(['pending', 'approved', 'rejected'])
  status?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  reviewNotes?: string;
}