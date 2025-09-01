import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    const createdCourse = new this.courseModel(createCourseDto);
    return await createdCourse.save();
  }

  async findAll(): Promise<CourseDocument[]> {
    return this.courseModel.find().exec();
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseModel.findById(id).exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async findByCode(code: string): Promise<Course> {
    const course = await this.courseModel.findOne({ code }).exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const updatedCourse = await this.courseModel
      .findByIdAndUpdate(id, updateCourseDto, { new: true })
      .exec();

    if (!updatedCourse) {
      throw new NotFoundException('Course not found');
    }

    return updatedCourse;
  }

  async remove(id: string): Promise<void> {
    const result = await this.courseModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Course not found');
    }
  }


  async seed(): Promise<CourseDocument[]> {
    const existingCourses = await this.courseModel.countDocuments();
    if (existingCourses > 0) {
      return this.findAll();
    }

    const sampleCourses = [
      {
        code: 'CSE110',
        name: 'Programming Language I',
        department: 'CSE',
        credits: 3,
        description: 'Introduction to programming using C language',
      },
      {
        code: 'CSE111',
        name: 'Programming Language II',
        department: 'CSE',
        credits: 3,
        description: 'Object-oriented programming using Java',
      },
      {
        code: 'CSE220',
        name: 'Data Structures',
        department: 'CSE',
        credits: 3,
        description: 'Study of fundamental data structures and algorithms',
      },
      {
        code: 'CSE221',
        name: 'Algorithms',
        department: 'CSE',
        credits: 3,
        description: 'Design and analysis of computer algorithms',
      },
      {
        code: 'CSE370',
        name: 'Database Systems',
        department: 'CSE',
        credits: 3,
        description: 'Database design, implementation, and management',
      },
      {
        code: 'MAT110',
        name: 'Calculus and Analytical Geometry',
        department: 'MAT',
        credits: 3,
        description: 'Differential and integral calculus',
      },
      {
        code: 'MAT120',
        name: 'Linear Algebra',
        department: 'MAT',
        credits: 3,
        description: 'Vector spaces, matrices, and linear transformations',
      },
      {
        code: 'PHY111',
        name: 'Physics I',
        department: 'PHY',
        credits: 3,
        description: 'Mechanics and thermodynamics',
      },
    ];

    const createdCourses = await this.courseModel.insertMany(sampleCourses);
    return createdCourses as any;
  }
}
