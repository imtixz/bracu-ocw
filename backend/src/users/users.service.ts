import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import { UserProfile, LeaderboardEntry } from './user.interface';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel
      .find({})
      .select('email role score uploadCount isBanned createdAt bannedAt')
      .sort({ createdAt: -1 })
      .exec();
  }

  async createUnverifiedUser(
    email: string,
    magicLinkToken: string,
    expirationTime: Date,
  ): Promise<UserDocument> {
    const newUser = new this.userModel({
      email,
      magicLinkToken,
      magicLinkExpires: expirationTime,
      isVerified: false,
    });

    return newUser.save();
  }

  async updateMagicLinkToken(
    userId: string,
    magicLinkToken: string,
    expirationTime: Date,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(
        userId,
        {
          magicLinkToken,
          magicLinkExpires: expirationTime,
        },
        { new: true },
      )
      .exec();
  }

  async findByMagicLinkToken(token: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ magicLinkToken: token }).exec();
  }

  async verifyUser(userId: string): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(
        userId,
        {
          isVerified: true,
          $unset: { magicLinkToken: 1, magicLinkExpires: 1 },
        },
        { new: true },
      )
      .exec();
  }

  async clearMagicLinkToken(userId: string): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $unset: { magicLinkToken: 1, magicLinkExpires: 1 },
        },
        { new: true },
      )
      .exec();
  }

  toProfile(user: UserDocument): UserProfile {
    return {
      id: user._id,
      email: user.email,
      role: user.role,
      score: user.score || 0,
      uploadCount: user.uploadCount || 0,
      isBanned: user.isBanned || false,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async banUser(
    userId: string,
    bannedBy: string,
    reason?: string,
  ): Promise<UserDocument | null> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          isBanned: true,
          bannedAt: new Date(),
          bannedBy,
          banReason: reason,
        },
        { new: true },
      )
      .exec();
  }

  async unbanUser(userId: string): Promise<UserDocument | null> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $unset: {
            isBanned: 1,
            bannedAt: 1,
            bannedBy: 1,
            banReason: 1,
          },
        },
        { new: true },
      )
      .exec();
  }

  async incrementScore(
    userId: string,
    points: number = 10,
  ): Promise<UserDocument | null> {
    return await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $inc: {
            score: points,
            uploadCount: 1,
          },
        },
        { new: true },
      )
      .exec();
  }

  async getLeaderboard(
    limit: number = 10,
    offset: number = 0,
  ): Promise<LeaderboardEntry[]> {
    const users = await this.userModel
      .find({ score: { $gt: 0 } })
      .sort({ score: -1, uploadCount: -1 })
      .skip(offset)
      .limit(limit)
      .select('email score uploadCount')
      .exec();

    return users.map((user) => ({
      id: user._id,
      email: user.email,
      score: user.score,
      uploadCount: user.uploadCount,
    }));
  }
}
