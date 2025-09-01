import { IsString, IsNumber, IsOptional, Min, Max, MinLength } from 'class-validator';

export class UpdateCourseDto {
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Course code is required' })
  code?: string;

  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Course name is required' })
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Department is required' })
  department?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  credits?: number;

  @IsOptional()
  @IsString()
  description?: string;
}