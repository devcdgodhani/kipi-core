import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { Server } from 'socket.io';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { EmailService } from '../email/email.service';
import { WhatsappService } from './whatsapp.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@Injectable()
export class NotificationService implements OnModuleInit {
  private readonly logger = new Logger(NotificationService.name);
  
  @WebSocketServer()
  server: Server;

  constructor(
    private configService: ConfigService,
    private emailService: EmailService,
    private whatsappService: WhatsappService,
  ) {}

  onModuleInit() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      const projectId = this.configService.get('FIREBASE_PROJECT_ID');
      const clientEmail = this.configService.get('FIREBASE_CLIENT_EMAIL');
      const privateKey = this.configService.get('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

      if (projectId && clientEmail && privateKey) {
        if (!admin.apps.length) {
          admin.initializeApp({
            credential: admin.credential.cert({
              projectId,
              clientEmail,
              privateKey,
            }),
          });
          this.logger.log('Firebase Admin initialized successfully');
        }
      } else {
        this.logger.warn('Firebase credentials not found. Push notifications will be disabled.');
      }
    } catch (error) {
      this.logger.error(`Failed to initialize Firebase: ${error.message}`);
    }
  }

  async notifyUser(
    userId: string,
    channels: { email?: string; phone?: string; fcmToken?: string },
    type: 'ORDER_UPDATE' | 'WELCOME' | 'OTP' | 'INVOICE',
    payload: any,
  ) {
    const results: any = {};

    // 1. Email Notification
    if (channels.email) {
      if (type === 'WELCOME') {
        results.email = await this.emailService.sendWelcomeEmail(channels.email, payload.name);
      } else if (type === 'OTP') {
        results.email = await this.emailService.sendOTPEmail(channels.email, payload.name, payload.otp);
      } else if (type === 'ORDER_UPDATE') {
        results.email = await this.emailService.sendOrderStatusEmail(channels.email, payload.name, payload.orderNumber, payload.status);
      }
    }

    // 2. WhatsApp Notification
    if (channels.phone) {
        let message = '';
        if (type === 'WELCOME') message = `Welcome to Kipi Core, ${payload.name}!`;
        else if (type === 'OTP') message = `Your OTP is ${payload.otp}`;
        else if (type === 'ORDER_UPDATE') message = `Order ${payload.orderNumber} status: ${payload.status}`;
        
        if (message) {
            results.whatsapp = await this.whatsappService.sendMessage(channels.phone, message);
        }
    }
    
    // 3. Push Notification
    if (channels.fcmToken) {
        // Logic to send push notification based on type
        // await this.sendPushNotification(channels.fcmToken, title, body);
    }

    return results;
  }

  async sendInvoice(user: { email?: string; phone?: string; name: string }, orderNumber: string, pdfBuffer: Buffer) {
    // 1. Send via Email
    if (user.email) {
        await this.emailService.sendInvoiceEmail(user.email, user.name, orderNumber, pdfBuffer);
    }

    // 2. Send via WhatsApp
    if (user.phone) {
        await this.whatsappService.sendFile(user.phone, pdfBuffer, `Invoice for Order ${orderNumber}`);
    }
  }

  async sendPushNotification(token: string, title: string, body: string, data?: any) {
    if (!admin.apps.length) {
      this.logger.warn('Firebase not initialized. Cannot send push notification.');
      return false;
    }

    try {
      await admin.messaging().send({
        token,
        notification: {
          title,
          body,
        },
        data: data ? this.serializeData(data) : {},
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error.message}`);
      return false;
    }
  }

  private serializeData(data: any): Record<string, string> {
    const serialized: Record<string, string> = {};
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'object') {
        serialized[key] = JSON.stringify(value);
      } else {
        serialized[key] = String(value);
      }
    }
    return serialized;
  }
}
