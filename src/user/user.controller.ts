import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ActivateUserDto } from './dto/activate-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UserService) {}

  // ----------------------------
  // Routes statiques / fixes
  // ----------------------------

  // Créer un utilisateur
  @Post()
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  // Activer un compte utilisateur
  @Put('activate')
  activate(@Body() activateUserDto: ActivateUserDto) {
    const { email, password } = activateUserDto;
    return this.userService.activateAccount(email, password);
  }

  // Lister tous les utilisateurs actifs
  @Get('active')
  findActive() {
    return this.userService.findActive();
  }

  // Trouver un utilisateur par email
  @Get('email/:email')
  findOneByEmail(@Param('email') email: string) {
    return this.userService.findOneByEmail(email);
  }

  // Trouver les utilisateurs par rôle
  @Get('role/:role')
  findUsersByRole(@Param('role') role: string) {
    return this.userService.findUsersByRole(role);
  }

  // Trouver les utilisateurs inactifs depuis 6 mois
  @Get('inactive')
  findInactiveUsers() {
    return this.userService.findInactiveUsers();
  }

  // Trouver les utilisateurs par domaine email
  @Get('domain/:domain')
  findUsersByDomain(@Param('domain') domain: string) {
    return this.userService.findUsersByDomain(domain);
  }

  // Trouver les utilisateurs récents (derniers 7 jours)
  @Get('recent')
  findRecentUsers() {
    return this.userService.findRecentUsers();
  }

  // Pagination
  @Get('paginated')
  findPaginatedUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.userService.findPaginatedUsers(page, limit);
  }

  // Trier utilisateurs
  @Get('sorted')
  findSortedUsers() {
    return this.userService.findSortedUsers();
  }

  // Tri multiple
  @Get('sorted-multi')
  findUsersWithMultipleSorting() {
    return this.userService.findUsersWithMultipleSorting();
  }

  // Limiter les utilisateurs récents
  @Get('recent-limit/:limit')
  findRecentUsersLimit(@Param('limit') limit: number) {
    return this.userService.findRecentUsersLimit(limit);
  }

  // Moyenne temps entre création et mise à jour
  @Get('average-time')
  calculateAverageTimeBetweenCreateAndUpdate() {
    return this.userService.calculateAverageTimeBetweenCreateAndUpdate();
  }

  // ----------------------------
  // Routes dynamiques : ID
  // ----------------------------

  // Trouver un utilisateur par ID
  @Get(':id')
  findUserById(@Param('id') id: string) {
    return this.userService.findOneById(id);
  }

  // Mettre à jour un utilisateur
  @Put('update/:id')
  updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  // Supprimer un utilisateur
  @Delete('delete/:id')
  deleteUser(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
