import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository, LessThan, MoreThan, Like } from 'typeorm';
import { ObjectId } from 'mongodb';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: MongoRepository<User>,
  ) {}

  /** Créer un nouvel utilisateur */
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const existingUser = await this.userRepository.findOne({ where: { email: createUserDto.email } });
      if (existingUser) {
        throw new BadRequestException('Un utilisateur avec cet email existe déjà.');
      }

      const user = this.userRepository.create({
        ...createUserDto,
        active: false,
      });

      return await this.userRepository.save(user);
    } catch (error) {
      console.error('Error during save operation:', error);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to create the user');
    }
  }

  /** Retourne tous les utilisateurs */
  async findAll(): Promise<User[]> {
    try {
      const users = await this.userRepository.find();
      if (!users || users.length === 0) throw new NotFoundException('No users found');
      return users;
    } catch (error) {
      console.error('Error during find operation:', error);
      throw new InternalServerErrorException('Failed to retrieve users');
    }
  }

  /** Trouver un utilisateur par ID */
  async findOneById(id: string): Promise<User> {
    try {
      if (!ObjectId.isValid(id)) {
        throw new NotFoundException(`Invalid user id: ${id}`);
      }
      const objectId = new ObjectId(id);
      const user = await this.userRepository.findOneBy({ _id: objectId } as any);
      if (!user) throw new NotFoundException(`User with id ${id} not found`);
      return user;
    } catch (error) {
      console.error('Error during find operation:', error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve the user');
    }
  }

  /** Trouver un utilisateur par email */
  async findOneByEmail(email: string): Promise<User> {
    try {
      const user = await this.userRepository.findOneBy({ email });
      if (!user) throw new NotFoundException(`User with email ${email} not found`);
      return user;
    } catch (error) {
      console.error('Error during find operation:', error);
      throw new InternalServerErrorException('Failed to retrieve the user');
    }
  }

  /** Retourne tous les utilisateurs actifs */
  async findActive(): Promise<User[]> {
    try {
      const users = await this.userRepository.find({ where: { active: true } });
      if (!users || users.length === 0) throw new NotFoundException('No active users found');
      return users;
    } catch (error) {
      console.error('Error during find operation:', error);
      throw new InternalServerErrorException('Failed to retrieve active users');
    }
  }

  /** Mettre à jour un utilisateur */
  async update(id: string, attrs: Partial<UpdateUserDto>): Promise<User> {
    try {
      const user = await this.findOneById(id);
      Object.assign(user, attrs);
      return await this.userRepository.save(user);
    } catch (error) {
      console.error('Error during update operation:', error);
      throw new InternalServerErrorException('Failed to update the user');
    }
  }

  /** Supprimer un utilisateur */
  async remove(id: string): Promise<void> {
    try {
      await this.findOneById(id); // vérifie que l'utilisateur existe
      await this.userRepository.delete({ _id: new ObjectId(id) } as any);
    } catch (error) {
      console.error('Error during remove operation:', error);
      throw new InternalServerErrorException('Failed to remove the user');
    }
  }

  /** Activer un compte utilisateur */
  async activateAccount(email: string, password: string): Promise<User> {
    try {
      const user = await this.findOneByEmail(email);
      if (user.password !== password) {
        throw new BadRequestException('Invalid credentials');
      }
      user.active = true;
      return await this.userRepository.save(user);
    } catch (error) {
      console.error('Error during account activation:', error);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to activate the account');
    }
  }

  /** Utilisateurs par rôle */
  async findUsersByRole(role: string) {
    return await this.userRepository.find({
      select: role === 'admin' ? ['id', 'email', 'role', 'createdAt', 'updatedAt'] : ['id', 'email'],
    });
  }

  /** Utilisateurs inactifs depuis 6 mois */
  async findInactiveUsers() {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return await this.userRepository.find({ where: { updatedAt: LessThan(sixMonthsAgo) } });
  }

  /** Utilisateurs par domaine email */
  async findUsersByDomain(domain: string) {
    return await this.userRepository.find({ where: { email: Like(`%@${domain}`) } });
  }

  /** Utilisateurs créés récemment (7 jours) */
  async findRecentUsers() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return await this.userRepository.find({ where: { createdAt: MoreThan(sevenDaysAgo) } });
  }

  /** Compter utilisateurs par rôle */
  async countUsersByRole() {
    return await this.userRepository.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]).toArray();
  }

  /** Utilisateurs par intervalle de dates */
  async findUsersByDateRange(startDate: Date, endDate: Date) {
    return await this.userRepository.find({
      where: { createdAt: { $gte: startDate, $lte: endDate } },
    });
  }

  /** Récupérer les derniers utilisateurs avec limite */
  async findRecentUsersLimit(limit: number): Promise<User[]> {
    return await this.userRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /** Temps moyen entre création et mise à jour */
  async calculateAverageTimeBetweenCreateAndUpdate(): Promise<number> {
    const result = await this.userRepository.aggregate([
      {
        $project: {
          timeDiffInDays: {
            $divide: [
              { $subtract: ['$updatedAt', '$createdAt'] },
              1000 * 60 * 60 * 24,
            ],
          },
        },
      },
      { $group: { _id: null, averageDays: { $avg: '$timeDiffInDays' } } },
    ]).toArray();
    return result[0]?.averageDays || 0;
  }

  /** Pagination simple */
  async findPaginatedUsers(page: number, limit: number) {
    return await this.userRepository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  /** Tri par date de création */
  async findSortedUsers() {
    return await this.userRepository.find({ order: { createdAt: 'DESC' } });
  }

  /** Tri multiple : rôle ascendant, date création descendant */
  async findUsersWithMultipleSorting(): Promise<User[]> {
    return await this.userRepository.find({
      order: { role: 'ASC', createdAt: 'DESC' },
    });
  }

  /** Désactiver comptes inactifs depuis un an */
  async deactivateOldAccounts(): Promise<void> {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    await this.userRepository.updateMany(
      { updatedAt: { $lte: oneYearAgo } },
      { $set: { active: false } }
    );
  }

  /** Mettre à jour le rôle des utilisateurs d’un domaine */
  async updateUsersRoleByDomain(domain: string, newRole: string) {
    return await this.userRepository.updateMany(
      { email: { $regex: `@${domain}$` } },
      { $set: { role: newRole } }
    );
  }
}
