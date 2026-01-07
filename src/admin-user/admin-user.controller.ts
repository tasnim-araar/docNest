import { Controller, Get } from '@nestjs/common';
import { UserService } from '../user/user.service';

@Controller('admin-user')
export class AdminUserController {

  constructor(private userService: UserService) {}
  @Get()
  findAll() {
    return this.userService.findAll();
  }
}
