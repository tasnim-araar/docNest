import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/user.entity';
import { AdminUserController } from './admin-user/admin-user.controller';
import { ClientUserController } from './client-user/client-user.controller';
import { ChatGateway } from './messages/chat/chat.gateway';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    MessagesModule,
    TypeOrmModule.forRoot({
      type: 'mongodb', // Déclare que c'est MongoDB
      host: 'localhost', // L'adresse de ton serveur MongoDB
      port: 27017, // Le port de MongoDB
      database: 'atelier-s4', // Nom de la base de données
      entities: [User], // Liste des entités
      synchronize: true, // Synchroniser les entités avec la base de données
    }),
    UserModule,
  ],
  controllers: [AppController, AdminUserController, ClientUserController],
  providers: [AppService, ChatGateway],
})
export class AppModule {}
