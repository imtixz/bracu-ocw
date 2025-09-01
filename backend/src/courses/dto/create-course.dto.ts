import { IsString, IsNumber, IsOptional, Min, Max, MinLength } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @MinLength(1, { message: 'Course code is required' })
  code: string;

  @IsString()
  @MinLength(1, { message: 'Course name is required' })
  name: string;

  @IsString()
  @MinLength(1, { message: 'Department is required' })
  department: string;

  @IsNumber()
  @Min(0)
  @Max(10)
  credits: number;

  @IsOptional()
  @IsString()
  description?: string;
}