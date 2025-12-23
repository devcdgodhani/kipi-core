import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CartService } from '../cart/cart.service';
import { ProductsRepository } from '../products/products.repository';
import { ProductsService } from '../products/products.service';
import { InventoryMovementReason } from '../inventory/schemas/inventory-log.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { NotificationService } from '../notifications/notification.service';
import { InvoiceService } from '../invoices/invoice.service';
import { UsersService } from '../users/users.service';
import { Inject, forwardRef } from '@nestjs/common';
import { OrderStatus, PaymentStatus, PaymentMethod } from './schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly cartService: CartService,
    private readonly productsRepository: ProductsRepository,
    private readonly productsService: ProductsService,
    private readonly notificationService: NotificationService,
    @Inject(forwardRef(() => InvoiceService)) private readonly invoiceService: InvoiceService,
    @Inject(forwardRef(() => UsersService)) private readonly usersService: UsersService,
  ) {}

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    const cart = await this.cartService.getCart(userId);

    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Check COD availability
    if (createOrderDto.paymentMethod === PaymentMethod.COD) {
      for (const item of cart.items) {
        const product = await this.productsRepository.findOne({ _id: item.product });
        if (!product.isCodAvailable) {
          throw new BadRequestException(`COD not available for product: ${product.name}`);
        }
      }
    }

    // Prepare order items
    const orderItems = await Promise.all(
      cart.items.map(async (item) => {
        const product = await this.productsRepository.findOne({ _id: item.product });
        return {
          product: item.product,
          sku: item.sku,
          productName: product.name,
          quantity: item.quantity,
          price: item.price,
          totalPrice: item.price * item.quantity,
        };
      })
    );

    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const order = await this.ordersRepository.create({
      orderNumber,
      customer: userId,
      items: orderItems,
      subtotal: cart.totalAmount,
      discount: cart.discount || 0,
      couponCode: cart.couponCode,
      shippingCharges: 0, // TODO: Calculate based on pincode
      totalAmount: cart.totalAmount - (cart.discount || 0),
      status: OrderStatus.PENDING,
      paymentMethod: createOrderDto.paymentMethod,
      paymentStatus: createOrderDto.paymentMethod === PaymentMethod.COD ? PaymentStatus.PENDING : PaymentStatus.PENDING,
      shippingAddress: createOrderDto.shippingAddress,
      reseller: createOrderDto.resellerId,
      resellerMargin: createOrderDto.resellerMargin || 0,
      history: [{
        status: OrderStatus.PENDING,
        timestamp: new Date(),
        comment: 'Order placed',
      }],
    } as any);

    // Update Inventory
    for (const item of orderItems) {
      await this.productsService.adjustStock(
        item.product.toString(),
        item.sku,
        -item.quantity,
        InventoryMovementReason.ORDER_PLACED,
        order._id.toString(),
        userId
      );
    }

    // Clear cart after order
    await this.cartService.clearCart(userId);

    return order;
  }

  async getMyOrders(userId: string) {
    return this.ordersRepository.find({ customer: userId });
  }

  async getOrderById(orderId: string) {
    const order = await this.ordersRepository.findOne({ _id: orderId });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async getAllOrders(filters?: any) {
    const query: any = {};
    if (filters?.status) {
      query.status = filters.status;
    }
    if (filters?.paymentStatus) {
      query.paymentStatus = filters.paymentStatus;
    }
    return this.ordersRepository.find(query);
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, updatedBy?: string, comment?: string) {
    const order = await this.getOrderById(orderId);

    // State machine validation
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.RETURNED],
      [OrderStatus.DELIVERED]: [OrderStatus.RETURNED],
      [OrderStatus.CANCELLED]: [],
      [OrderStatus.RETURNED]: [],
    };

    if (!validTransitions[order.status].includes(status)) {
      throw new BadRequestException(`Cannot transition from ${order.status} to ${status}`);
    }

    order.history.push({
      status,
      timestamp: new Date(),
      updatedBy,
      comment,
    });

    const updatedOrder = await this.ordersRepository.findOneAndUpdate(
      { _id: orderId },
      { status, history: order.history },
    );

    // Invoice & Notification Logic
    if (status === OrderStatus.DELIVERED) {
      try {
        const user = await this.usersService.getUserById(order.customer.toString());
        const pdfBuffer = await this.invoiceService.generateInvoice(orderId);
        
        await this.notificationService.sendInvoice(
          { email: user.email, phone: user.phone, name: user.name },
          order.orderNumber,
          pdfBuffer
        );
        
        // Also send generic update
        await this.notificationService.notifyUser(
          order.customer.toString(),
          { email: user.email, phone: user.phone },
          'ORDER_UPDATE',
          { name: user.name, orderNumber: order.orderNumber, status }
        );
      } catch (error) {
        console.error('Failed to send invoice/notification:', error);
      }
    }
    
    return updatedOrder;
  }

  async updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus, paymentId?: string) {
    return this.ordersRepository.findOneAndUpdate(
      { _id: orderId },
      { paymentStatus, paymentId },
    );
  }
}
