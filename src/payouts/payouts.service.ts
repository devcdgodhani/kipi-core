import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PayoutsRepository } from './payouts.repository';
import { OrdersRepository } from '../orders/orders.repository';
import { PayoutStatus } from './schemas/payout.schema';
import { OrderStatus, PaymentStatus } from '../orders/schemas/order.schema';

@Injectable()
export class PayoutsService {
  constructor(
    private readonly payoutsRepository: PayoutsRepository,
    private readonly ordersRepository: OrdersRepository,
  ) {}

  async getEligibleOrders(resellerId: string) {
    // Find all orders for this reseller that are Delivered, Paid, and not yet linked to a Payout
    // Note: In a real system, you'd check if the order ID is NOT in any Payout.orders array.
    // Simplifying here by fetching all delivered/paid orders for the reseller and filtering.
    
    // 1. Get all orders for reseller
    const orders = await this.ordersRepository.find({
      reseller: resellerId,
      status: OrderStatus.DELIVERED,
      paymentStatus: PaymentStatus.PAID,
    });

    // 2. Get all existing payouts to exclude already processed orders
    const payouts = await this.payoutsRepository.find({ reseller: resellerId });
    const paidOrderIds = new Set(payouts.flatMap(p => p.orders.map(o => o.toString())));

    return orders.filter(order => !paidOrderIds.has(order._id.toString()));
  }

  async createPayoutRequest(resellerId: string) {
    const eligibleOrders = await this.getEligibleOrders(resellerId);

    if (eligibleOrders.length === 0) {
      throw new BadRequestException('No eligible orders for payout');
    }

    const totalAmount = eligibleOrders.reduce((sum, order) => sum + (order.resellerMargin || 0), 0);

    if (totalAmount <= 0) {
      throw new BadRequestException('Total payout amount is zero');
    }

    return this.payoutsRepository.create({
      reseller: resellerId,
      amount: totalAmount,
      orders: eligibleOrders.map(o => o._id),
      status: PayoutStatus.PENDING,
    } as any);
  }

  async getResellerPayouts(resellerId: string) {
    return this.payoutsRepository.find({ reseller: resellerId });
  }

  async getAllPayouts(filters?: any) {
    return this.payoutsRepository.find(filters || {});
  }

  async processPayout(payoutId: string, transactionId: string, notes?: string) {
    const payout = await this.payoutsRepository.findOne({ _id: payoutId });
    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    if (payout.status === PayoutStatus.PAID) {
      throw new BadRequestException('Payout already paid');
    }

    return this.payoutsRepository.findOneAndUpdate(
      { _id: payoutId },
      {
        status: PayoutStatus.PAID,
        transactionId,
        notes,
        processedAt: new Date(),
      },
    );
  }
}
