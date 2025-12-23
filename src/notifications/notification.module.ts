import { Module, Global } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { WhatsappService } from './whatsapp.service';
import { WhatsappController } from './whatsapp.controller';

@Global()
@Module({
  controllers: [WhatsappController],
  providers: [NotificationService, WhatsappService],
  exports: [NotificationService, WhatsappService],
})
export class NotificationModule {}
