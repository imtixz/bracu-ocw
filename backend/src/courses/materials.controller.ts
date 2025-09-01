import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ValidationPipe,
  Request,
  Query,
  UseInterceptors,
  UploadedFiles,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MaterialsService } from './materials.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ModeratorGuard } from './guards/moderator.guard';
import { NotBannedGuard } from '../users/guards/not-banned.guard';

@Controller('materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, NotBannedGuard)
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads/materials',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            file.fieldname + '-' + uniqueSuffix + extname(file.originalname),
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedTypes = /\.(pdf|doc|docx|ppt|pptx|txt|jpg|jpeg|png|zip)$/i;
        if (allowedTypes.test(file.originalname)) {
          cb(null, true);
        } else {
          cb(new Error('Invalid file type'), false);
        }
      },
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    }),
  )
  create(
    @Body(ValidationPipe) createMaterialDto: CreateMaterialDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Request() req,
  ) {
    return this.materialsService.create(createMaterialDto, files, req.user.id);
  }

  @Get()
  findAll(@Query('courseId') courseId?: string) {
    return this.materialsService.findAll(courseId);
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  getReports(@Request() req) {
    return this.materialsService.getReports(req.user.role);
  }

  @Get('download/:filename')
  downloadFile(@Param('filename') filename: string, @Res() res) {
    const filePath = `./uploads/materials/${filename}`;
    res.download(filePath, (err) => {
      if (err) {
        res.status(404).send('File not found');
      }
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.materialsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateMaterialDto: UpdateMaterialDto,
    @Request() req,
  ) {
    return this.materialsService.update(id, updateMaterialDto, req.user.role);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  remove(@Param('id') id: string, @Request() req) {
    return this.materialsService.remove(id, req.user.role);
  }

  @Post(':id/report')
  @UseGuards(JwtAuthGuard)
  report(@Param('id') id: string, @Request() req) {
    return this.materialsService.report(id, req.user.id);
  }
}
