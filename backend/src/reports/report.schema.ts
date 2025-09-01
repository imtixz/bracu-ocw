import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ReportDocument = Report &
  Document & {
    _id: string;
    createdAt: Date;
    updatedAt: Date;
  };

@Schema({ timestamps: true })
export class Report {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Material' })
  materialId: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  reportedBy: string;

  @Prop({ required: true })
  reason: string;

  @Prop({ 
    required: true, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reviewedBy?: string;

  @Prop()
  reviewDate?: Date;

  @Prop()
  reviewNotes?: string;
}

export const ReportSchema = SchemaFactory.createForClass(Report);