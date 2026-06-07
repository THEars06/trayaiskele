import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Post()
  create(
    @Body()
    body: {
      email: string;
      password: string;
      fullName: string;
      role?: string;
    },
  ) {
    return this.userService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body()
    body: {
      email?: string;
      password?: string;
      fullName?: string;
      role?: string;
      isActive?: boolean;
    },
  ) {
    return this.userService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { sub: string } }) {
    if (req.user.sub === id) {
      throw new BadRequestException('Kendi hesabınızı silemezsiniz');
    }
    return this.userService.remove(id);
  }
}
