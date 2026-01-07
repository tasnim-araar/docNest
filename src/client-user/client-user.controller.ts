import { Controller, Get } from '@nestjs/common';
import { UserService } from '../user/user.service';

@Controller('client-user')
export class ClientUserController {
  constructor(private userService: UserService) {}
  @Get()
  findAll() {
    return this.userService.findAll();
  }
}
