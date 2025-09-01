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
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ModeratorGuard } from '../courses/guards/moderator.guard';
import { NotBannedGuard } from '../users/guards/not-banned.guard';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, NotBannedGuard)
  create(@Body(ValidationPipe) createReportDto: CreateReportDto, @Request() req) {
    return this.reportsService.create(createReportDto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  findAll(@Request() req) {
    return this.reportsService.findAll();
  }

  @Get('material/:materialId')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  findByMaterial(@Param('materialId') materialId: string) {
    return this.reportsService.findByMaterial(materialId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateReportDto: UpdateReportDto,
    @Request() req,
  ) {
    return this.reportsService.update(id, updateReportDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  remove(@Param('id') id: string) {
    return this.reportsService.remove(id);
  }
}