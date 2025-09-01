import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  ValidationPipe,
  Request,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { BanUserDto } from './dto/ban-user.dto';
import { LeaderboardDto } from './dto/leaderboard.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ModeratorGuard } from '../courses/guards/moderator.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  getAllUsers() {
    return this.usersService.findAll();
  }

  @Get('leaderboard')
  getLeaderboard(@Query(ValidationPipe) leaderboardDto: LeaderboardDto) {
    return this.usersService.getLeaderboard(
      leaderboardDto.limit,
      leaderboardDto.offset,
    );
  }

  @Post(':id/ban')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  banUser(
    @Param('id') userId: string,
    @Body(ValidationPipe) banUserDto: BanUserDto,
    @Request() req,
  ) {
    return this.usersService.banUser(userId, req.user.id, banUserDto.reason);
  }

  @Delete(':id/ban')
  @UseGuards(JwtAuthGuard, ModeratorGuard)
  unbanUser(@Param('id') userId: string) {
    return this.usersService.unbanUser(userId);
  }
}