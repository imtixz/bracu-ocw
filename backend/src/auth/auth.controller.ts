import { Controller, Post, Body, UseGuards, Request, Get, ValidationPipe, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SendMagicLinkDto } from './dto/magic-link.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { UserProfile } from '../users/user.interface';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('send-magic-link')
  @HttpCode(HttpStatus.OK)
  async sendMagicLink(@Body(ValidationPipe) sendMagicLinkDto: SendMagicLinkDto) {
    return this.authService.sendMagicLink(sendMagicLinkDto.email);
  }

  @Get('verify-magic-link')
  async verifyMagicLink(@Query('token') token: string) {
    return this.authService.verifyMagicLink(token);
  }


  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req): UserProfile {
    return req.user;
  }
}
