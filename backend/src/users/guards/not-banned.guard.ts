import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from '../users.service';

@Injectable()
export class NotBannedGuard implements CanActivate {
  constructor(private usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    const fullUser = await this.usersService.findById(user.id);
    
    if (!fullUser) {
      return false;
    }

    if (fullUser.isBanned) {
      throw new ForbiddenException('User is banned from uploading materials');
    }

    return true;
  }
}