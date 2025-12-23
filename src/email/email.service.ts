import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string) {
    try {
      const info = await this.transporter.sendMail({
        from: this.configService.get('SMTP_FROM', '"Kipi Core" <noreply@kipicore.com>'),
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  async sendWelcomeEmail(to: string, name: string) {
    const html = `
      <h1>Welcome to Kipi Core!</h1>
      <p>Hi ${name},</p>
      <p>Thank you for registering with Kipi Core. We're excited to have you on board!</p>
      <p>Start exploring our products and enjoy shopping with us.</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, 'Welcome to Kipi Core', html);
  }

  async sendPasswordResetEmail(to: string, name: string, resetToken: string) {
    const resetUrl = `${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/reset-password?token=${resetToken}`;
    
    const html = `
      <h1>Password Reset Request</h1>
      <p>Hi ${name},</p>
      <p>You requested to reset your password. Click the link below to reset it:</p>
      <p><a href="${resetUrl}">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, 'Password Reset Request', html);
  }

  async sendOrderConfirmationEmail(to: string, name: string, orderNumber: string, totalAmount: number) {
    const html = `
      <h1>Order Confirmation</h1>
      <p>Hi ${name},</p>
      <p>Thank you for your order! Your order has been confirmed.</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
      <p>We'll send you another email when your order ships.</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, `Order Confirmation - ${orderNumber}`, html);
  }

  async sendOrderStatusEmail(to: string, name: string, orderNumber: string, status: string) {
    const html = `
      <h1>Order Status Update</h1>
      <p>Hi ${name},</p>
      <p>Your order status has been updated.</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>New Status:</strong> ${status}</p>
      <p>Thank you for shopping with us!</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, `Order Update - ${orderNumber}`, html);
  }

  async sendReturnApprovedEmail(to: string, name: string, orderNumber: string, refundAmount: number) {
    const html = `
      <h1>Return Request Approved</h1>
      <p>Hi ${name},</p>
      <p>Your return request has been approved.</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Refund Amount:</strong> ₹${refundAmount}</p>
      <p>The refund will be processed within 5-7 business days.</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, `Return Approved - ${orderNumber}`, html);
  }

  async sendOTPEmail(to: string, name: string, otp: string) {
    const html = `
      <h1>Verify Your Account</h1>
      <p>Hi ${name},</p>
      <p>Your OTP for account verification is:</p>
      <h2 style="color: #4CAF50;">${otp}</h2>
      <p>This OTP will expire in 10 minutes.</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    return this.sendEmail(to, 'Verify Your Account', html);
  }

  async sendInvoiceEmail(to: string, name: string, orderNumber: string, pdfBuffer: Buffer) {
    const html = `
      <h1>Invoice for Order #${orderNumber}</h1>
      <p>Hi ${name},</p>
      <p>Please find attached the invoice for your recent order.</p>
      <p>Thank you for shopping with us!</p>
      <p>Best regards,<br>Kipi Core Team</p>
    `;

    try {
      const info = await this.transporter.sendMail({
        from: this.configService.get('SMTP_FROM', '"Kipi Core" <noreply@kipicore.com>'),
        to,
        subject: `Invoice for Order #${orderNumber}`,
        html,
        attachments: [
          {
            filename: `invoice-${orderNumber}.pdf`,
            content: pdfBuffer,
          },
        ],
      });
      this.logger.log(`Invoice email sent: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      this.logger.error(`Failed to send invoice email: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}
