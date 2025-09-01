import { IsString, IsOptional, IsEnum, IsArray, ValidateNested, IsUrl, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class FileDto {
  @IsString()
  @MinLength(1, { message: 'File name is required' })
  name: string;

  @IsUrl({}, { message: 'Invalid file URL' })
  url: string;

  @IsOptional()
  @IsString()
  size?: string;
}

export class CreateMaterialDto {
  @IsString()
  @MinLength(1, { message: 'Course ID is required' })
  courseId: string;

  @IsOptional()
  @IsString()
  semester?: string;

  @IsOptional()
  @IsString()
  faculty?: string;

  @IsString()
  @MinLength(1, { message: 'Title is required' })
  title: string;

  @IsEnum([
    'outline',
    'assignment',
    'quiz',
    'midterm',
    'final',
    'slides',
  ])
  type: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FileDto)
  files?: FileDto[];

  @IsOptional()
  @IsUrl({}, { message: 'Invalid video URL' })
  videoUrl?: string;
}