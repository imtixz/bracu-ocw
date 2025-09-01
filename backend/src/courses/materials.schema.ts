import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MaterialDocument = Material &
  Document & {
    _id: string;
    createdAt: Date;
    updatedAt: Date;
  };

@Schema()
export class File {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  url: string;
}

export const FileSchema = SchemaFactory.createForClass(File);

@Schema({ timestamps: true })
export class Material {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Course' })
  courseId: string;

  @Prop()
  semester?: string;

  @Prop()
  faculty?: string;

  @Prop({ required: true })
  title: string;

  @Prop({
    required: true,
    enum: ['outline', 'assignment', 'quiz', 'midterm', 'final', 'slides'],
  })
  type: string;

  @Prop()
  description?: string;

  @Prop({ type: [FileSchema], default: [] })
  files: File[];

  @Prop({ default: 0 })
  reportCount: number;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  reportedBy: string[];

  @Prop({ type: Types.ObjectId, ref: 'User' })
  uploadedBy?: string;

  @Prop({ default: false })
  hidden: boolean;
}

export const MaterialSchema = SchemaFactory.createForClass(Material);
