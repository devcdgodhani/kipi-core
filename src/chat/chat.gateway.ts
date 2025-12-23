import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesRepository } from './messages.repository';

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly messagesRepository: MessagesRepository) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('message')
  async handleMessage(@MessageBody() data: any): Promise<any> {
    if (typeof data === 'string') {
        try {
            data = JSON.parse(data);
        } catch (e) {
            data = { content: data, email: 'anonymous@example.com' };
        }
    }
    await this.messagesRepository.create({
      content: data.content,
      email: data.email,
    });
    this.server.emit('message', data);
    return data;
  }
}
