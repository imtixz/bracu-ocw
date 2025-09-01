import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Material, MaterialDocument } from './materials.schema';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class MaterialsService {
  constructor(
    @InjectModel(Material.name) private materialModel: Model<MaterialDocument>,
    private usersService: UsersService,
  ) {}

  async create(
    createMaterialDto: CreateMaterialDto,
    files: Express.Multer.File[],
    uploadedBy: string,
  ): Promise<Material> {
    const fileObjects = files?.map(file => ({
      name: file.originalname,
      url: `/uploads/materials/${file.filename}`,
      size: (file.size / 1024).toFixed(2) + ' KB'
    })) || [];

    const createdMaterial = new this.materialModel({
      ...createMaterialDto,
      files: fileObjects,
      uploadedBy,
    });

    const savedMaterial = await createdMaterial.save();

    // Award points to user for uploading material
    await this.usersService.incrementScore(uploadedBy, 10);

    return savedMaterial;
  }

  async findAll(courseId?: string): Promise<Material[]> {
    const filter = courseId ? { courseId, hidden: false } : { hidden: false };
    return this.materialModel
      .find(filter)
      .populate('uploadedBy', 'email')
      .populate('courseId', 'code name')
      .exec();
  }

  async findOne(id: string): Promise<Material> {
    const material = await this.materialModel
      .findById(id)
      .populate('uploadedBy', 'email')
      .populate('courseId', 'code name')
      .exec();

    if (!material) {
      throw new NotFoundException('Material not found');
    }
    return material;
  }

  async update(
    id: string,
    updateMaterialDto: UpdateMaterialDto,
    userRole: string,
  ): Promise<Material> {
    if (userRole !== 'moderator' && userRole !== 'admin') {
      throw new ForbiddenException(
        'Only moderators and admins can update materials',
      );
    }

    const updatedMaterial = await this.materialModel
      .findByIdAndUpdate(id, updateMaterialDto, { new: true })
      .populate('uploadedBy', 'email')
      .populate('courseId', 'code name')
      .exec();

    if (!updatedMaterial) {
      throw new NotFoundException('Material not found');
    }

    return updatedMaterial;
  }

  async remove(id: string, userRole: string): Promise<void> {
    if (userRole !== 'moderator' && userRole !== 'admin') {
      throw new ForbiddenException(
        'Only moderators and admins can delete materials',
      );
    }

    const result = await this.materialModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Material not found');
    }
  }

  async report(id: string, userId: string): Promise<Material> {
    const material = await this.materialModel.findById(id).exec();
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    if (material.reportedBy.includes(userId)) {
      throw new ForbiddenException('You have already reported this material');
    }

    material.reportedBy.push(userId);
    material.reportCount = material.reportedBy.length;

    return await material.save();
  }

  async getReports(userRole: string): Promise<Material[]> {
    if (userRole !== 'moderator' && userRole !== 'admin') {
      throw new ForbiddenException(
        'Only moderators and admins can view reports',
      );
    }

    return this.materialModel
      .find({ reportCount: { $gt: 0 } })
      .populate('uploadedBy', 'email')
      .populate('courseId', 'code name')
      .populate('reportedBy', 'email')
      .sort({ reportCount: -1 })
      .exec();
  }

  async hideMaterial(id: string): Promise<Material> {
    const material = await this.materialModel
      .findByIdAndUpdate(id, { hidden: true }, { new: true })
      .exec();

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    return material;
  }
}
