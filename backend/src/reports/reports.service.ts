import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Report, ReportDocument } from './report.schema';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { MaterialsService } from '../courses/materials.service';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
    private materialsService: MaterialsService,
  ) {}

  async create(
    createReportDto: CreateReportDto,
    reportedBy: string,
  ): Promise<Report> {
    // Check if user already reported this material
    const existingReport = await this.reportModel.findOne({
      materialId: createReportDto.materialId,
      reportedBy,
    });

    if (existingReport) {
      throw new ConflictException('You have already reported this material');
    }

    const createdReport = new this.reportModel({
      ...createReportDto,
      reportedBy,
    });

    return await createdReport.save();
  }

  async findAll(): Promise<Report[]> {
    return this.reportModel
      .find()
      .populate('materialId', 'title type description courseId')
      .populate({
        path: 'materialId',
        populate: {
          path: 'courseId',
          select: 'code name',
        },
      })
      .populate('reportedBy', 'email')
      .populate('reviewedBy', 'email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByMaterial(materialId: string): Promise<Report[]> {
    return this.reportModel
      .find({ materialId })
      .populate('reportedBy', 'email')
      .populate('reviewedBy', 'email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(
    id: string,
    updateReportDto: UpdateReportDto,
    reviewedBy: string,
  ): Promise<Report> {
    const updatedReport = await this.reportModel
      .findByIdAndUpdate(
        id,
        {
          ...updateReportDto,
          reviewedBy,
          reviewDate: new Date(),
        },
        { new: true },
      )
      .populate('materialId', 'title type description courseId')
      .populate({
        path: 'materialId',
        populate: {
          path: 'courseId',
          select: 'code name',
        },
      })
      .populate('reportedBy', 'email')
      .populate('reviewedBy', 'email')
      .exec();

    if (!updatedReport) {
      throw new NotFoundException('Report not found');
    }

    // If report is approved, hide the material
    if (updateReportDto.status === 'approved') {
      await this.materialsService.hideMaterial(updatedReport.materialId);
    }

    return updatedReport;
  }

  async remove(id: string): Promise<void> {
    const result = await this.reportModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Report not found');
    }
  }
}
