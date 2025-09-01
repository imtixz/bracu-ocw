import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CourseDocument = Course & Document & {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  department: string;

  @Prop({ required: true, min: 0, max: 10 })
  credits: number;

  @Prop()
  description?: string;
}

export const CourseSchema = SchemaFactory.createForClass(Course);