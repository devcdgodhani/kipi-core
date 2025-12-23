import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrdersService } from '../orders/orders.service';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '../orders/schemas/order.schema';
import * as crypto from 'crypto';

@ApiTags('Payment Webhooks')
@Controller('webhooks/payment')
export class PaymentWebhookController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly configService: ConfigService,
  ) {}

  @Post('razorpay')
  @ApiOperation({ summary: 'Razorpay payment webhook' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleRazorpayWebhook(
    @Body() body: any,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    const webhookSecret = this.configService.get('RAZORPAY_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new BadRequestException('Webhook secret not configured');
    }

    // Verify signature
    const shasum = crypto.createHmac('sha256', webhookSecret);
    shasum.update(JSON.stringify(body));
    const digest = shasum.digest('hex');

    if (digest !== signature) {
      throw new BadRequestException('Invalid signature');
    }

    // Handle event
    if (body.event === 'payment.captured') {
      const paymentId = body.payload.payment.entity.id;
      const orderId = body.payload.payment.entity.notes.orderId;
      
      if (orderId) {
        await this.ordersService.updatePaymentStatus(orderId, PaymentStatus.PAID, paymentId);
      }
    } else if (body.event === 'payment.failed') {
      const orderId = body.payload.payment.entity.notes.orderId;
      if (orderId) {
        await this.ordersService.updatePaymentStatus(orderId, PaymentStatus.FAILED);
      }
    }

    return { status: 'ok' };
  }

  @Post('paytm')
  @ApiOperation({ summary: 'Paytm payment webhook' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handlePaytmWebhook(@Body() body: any) {
    // Note: Paytm webhook verification logic differs significantly and usually involves checksum verification
    // This is a placeholder for the structure
    
    if (body.STATUS === 'TXN_SUCCESS') {
      const orderId = body.ORDERID;
      const paymentId = body.TXNID;
      await this.ordersService.updatePaymentStatus(orderId, PaymentStatus.PAID, paymentId);
    } else if (body.STATUS === 'TXN_FAILURE') {
      const orderId = body.ORDERID;
      await this.ordersService.updatePaymentStatus(orderId, PaymentStatus.FAILED);
    }

    return { status: 'ok' };
  }
}
