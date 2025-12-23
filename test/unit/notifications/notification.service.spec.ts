import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from '../../../src/notifications/notification.service';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../../../src/email/email.service';
import { WhatsappService } from '../../../src/notifications/whatsapp.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: EmailService, useValue: { sendWelcomeEmail: jest.fn(), sendOTPEmail: jest.fn(), sendOrderStatusEmail: jest.fn(), sendInvoiceEmail: jest.fn() } },
        { provide: WhatsappService, useValue: { sendMessage: jest.fn(), sendFile: jest.fn() } },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
