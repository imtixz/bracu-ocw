import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document & {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ enum: ['regular', 'moderator', 'admin'], default: 'regular' })
  role: string;

  @Prop()
  magicLinkToken?: string;

  @Prop()
  magicLinkExpires?: Date;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: 0 })
  uploadCount: number;

  @Prop({ default: false })
  isBanned: boolean;

  @Prop()
  bannedAt?: Date;

  @Prop()
  bannedBy?: string;

  @Prop()
  banReason?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);