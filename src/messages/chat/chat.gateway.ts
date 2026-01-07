import { WebSocketGateway, SubscribeMessage, MessageBody, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { MessagesService } from '../messages.service';

@WebSocketGateway({ cors: true })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly messagesService: MessagesService) {}

  // Quand un client envoie un message
  @SubscribeMessage('send_message')
  async handleMessage(@MessageBody() data: { content: string }) {
    const message = await this.messagesService.create(data.content, 'sent');
    this.server.emit('receive_message', message); // broadcast à tous
    return message;
  }
}
