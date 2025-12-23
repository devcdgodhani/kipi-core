import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrdersRepository } from '../orders/orders.repository';

@Injectable()
export class LogisticsService {
  private readonly logger = new Logger(LogisticsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly ordersRepository: OrdersRepository,
  ) {}

  async checkServiceability(pincode: string) {
    // Placeholder for Shiprocket/Delivery Partner API
    // In a real app, you would call: GET https://apiv2.shiprocket.in/v1/external/courier/serviceability/
    
    // Mock logic: allow all pincodes starting with '560' (Bangalore) or '110' (Delhi)
    const validPrefixes = ['560', '110', '400', '700'];
    const isServiceable = validPrefixes.some(prefix => pincode.startsWith(prefix));

    return {
      pincode,
      isServiceable: true, // Defaulting to true for demo purposes
      estimatedDeliveryDays: isServiceable ? 3 : 7,
      codAvailable: true,
    };
  }

  async createShipment(orderId: string) {
    const order = await this.ordersRepository.findOne({ _id: orderId });
    if (!order) {
      throw new Error('Order not found');
    }

    // Placeholder for creating order in Shiprocket
    // POST https://apiv2.shiprocket.in/v1/external/orders/create/adhoc

    const trackingId = `TRK-${Math.floor(Math.random() * 1000000)}`;
    const courier = 'Delhivery';

    // Update order with tracking info (assuming order schema has these fields or flexible)
    // For now just returning the mock data
    return {
      orderId,
      shipmentId: `SHIP-${Math.floor(Math.random() * 1000000)}`,
      trackingId,
      courier,
      labelUrl: 'https://example.com/label.pdf',
    };
  }

  async trackShipment(trackingId: string) {
    // Mock tracking
    return {
      trackingId,
      status: 'In Transit',
      location: 'Bangalore Hub',
      timestamp: new Date(),
      history: [
        { status: 'Picked Up', timestamp: new Date(Date.now() - 86400000) },
        { status: 'In Transit', timestamp: new Date() },
      ],
    };
  }
}
