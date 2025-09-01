import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';
import { UserProfile } from '../users/user.interface';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  async sendMagicLink(email: string): Promise<{ message: string }> {
    // Validate email domain
    if (!email.endsWith('@g.bracu.ac.bd')) {
      throw new BadRequestException('Only @g.bracu.ac.bd email addresses are allowed');
    }

    const existingUser = await this.usersService.findByEmail(email);
    const magicLinkToken = this.generateMagicLinkToken();
    const expiresIn = this.configService.get<string>('magicLink.expiresIn');
    const expirationTime = this.calculateExpirationTime(expiresIn!);

    if (existingUser) {
      // Update existing user (verified or unverified) with new magic link token
      await this.usersService.updateMagicLinkToken(
        existingUser.id,
        magicLinkToken,
        expirationTime,
      );
    } else {
      // Create new unverified user
      await this.usersService.createUnverifiedUser(
        email,
        magicLinkToken,
        expirationTime,
      );
    }

    await this.emailService.sendMagicLink(email, magicLinkToken);

    return { message: 'Magic link sent to your email' };
  }

  async verifyMagicLink(
    token: string,
  ): Promise<{ user: UserProfile; access_token: string }> {
    const user = await this.usersService.findByMagicLinkToken(token);

    if (!user) {
      throw new BadRequestException('Invalid magic link token');
    }

    if (user.magicLinkExpires && user.magicLinkExpires < new Date()) {
      throw new BadRequestException('Magic link has expired');
    }

    // Clear the magic link token and verify user if not already verified
    if (user.isVerified) {
      // User is already verified, just clear the magic link token
      await this.usersService.clearMagicLinkToken(user.id);
    } else {
      // User is not verified, verify them and clear the magic link token
      await this.usersService.verifyUser(user.id);
    }

    const payload = { email: user.email, sub: user.id };
    const userProfile = this.usersService.toProfile(user);

    return {
      user: userProfile,
      access_token: this.jwtService.sign(payload),
    };
  }

  private generateMagicLinkToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private calculateExpirationTime(expiresIn: string): Date {
    const now = new Date();
    const match = expiresIn.match(/^(\d+)([smhd])$/);

    if (!match) {
      return new Date(now.getTime() + 60 * 60 * 1000); // Default 1 hour
    }

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return new Date(now.getTime() + value * 1000);
      case 'm':
        return new Date(now.getTime() + value * 60 * 1000);
      case 'h':
        return new Date(now.getTime() + value * 60 * 60 * 1000);
      case 'd':
        return new Date(now.getTime() + value * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() + 60 * 60 * 1000);
    }
  }

  async validateToken(payload: any): Promise<UserProfile> {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.usersService.toProfile(user);
  }
}
