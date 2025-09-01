import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { Course, CourseSchema } from './course.schema';
import { Material, MaterialSchema } from './materials.schema';
import { User, UserSchema } from '../users/user.schema';
import { MaterialsModule } from './materials.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Course.name, schema: CourseSchema },
      { name: Material.name, schema: MaterialSchema },
      { name: User.name, schema: UserSchema },
    ]),
    MaterialsModule,
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [CoursesService],
})
export class CoursesModule {}