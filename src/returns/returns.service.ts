import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ReturnsRepository } from './returns.repository';
import { OrdersRepository } from '../orders/orders.repository';
import { ProductsRepository } from '../products/products.repository';
import { CreateReturnDto } from './dto/create-return.dto';
import { ReturnStatus, ReturnReason } from './schemas/return.schema';
import { OrderStatus } from '../orders/schemas/order.schema';

@Injectable()
export class ReturnsService {
  constructor(
    private readonly returnsRepository: ReturnsRepository,
    private readonly ordersRepository: OrdersRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async create(userId: string, createReturnDto: CreateReturnDto) {
    const order = await this.ordersRepository.findOne({ _id: createReturnDto.orderId });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.customer.toString() !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    if (order.status !== OrderStatus.DELIVERED) {
      throw new BadRequestException('Can only return delivered orders');
    }

    const orderItem = order.items.find(
      item => item.product.toString() === createReturnDto.productId && item.sku === createReturnDto.sku
    );

    if (!orderItem) {
      throw new NotFoundException('Product not found in order');
    }

    if (createReturnDto.quantity > orderItem.quantity) {
      throw new BadRequestException('Return quantity exceeds ordered quantity');
    }

    const returnRequest = await this.returnsRepository.create({
      order: createReturnDto.orderId,
      customer: userId,
      product: createReturnDto.productId,
      sku: createReturnDto.sku,
      quantity: createReturnDto.quantity,
      reason: createReturnDto.reason,
      description: createReturnDto.description,
      images: createReturnDto.images || [],
      status: ReturnStatus.REQUESTED,
      refundAmount: orderItem.price * createReturnDto.quantity,
    } as any);

    return returnRequest;
  }

  async getMyReturns(userId: string) {
    return this.returnsRepository.find({ customer: userId });
  }

  async getAllReturns(filters?: any) {
    const query: any = {};
    if (filters?.status) {
      query.status = filters.status;
    }
    return this.returnsRepository.find(query);
  }

  async getReturnById(id: string) {
    const returnRequest = await this.returnsRepository.findOne({ _id: id });
    if (!returnRequest) {
      throw new NotFoundException('Return request not found');
    }
    return returnRequest;
  }

  async approveReturn(id: string, adminId: string, comment?: string) {
    const returnRequest = await this.getReturnById(id);

    if (returnRequest.status !== ReturnStatus.REQUESTED) {
      throw new BadRequestException('Return request already processed');
    }

    // Restock inventory
    await this.restockInventory(returnRequest.product.toString(), returnRequest.sku, returnRequest.quantity);

    return this.returnsRepository.findOneAndUpdate(
      { _id: id },
      {
        status: ReturnStatus.APPROVED,
        adminComment: comment,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
    );
  }

  async rejectReturn(id: string, adminId: string, comment: string) {
    const returnRequest = await this.getReturnById(id);

    if (returnRequest.status !== ReturnStatus.REQUESTED) {
      throw new BadRequestException('Return request already processed');
    }

    return this.returnsRepository.findOneAndUpdate(
      { _id: id },
      {
        status: ReturnStatus.REJECTED,
        adminComment: comment,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
    );
  }

  async markAsRefunded(id: string, refundId: string) {
    return this.returnsRepository.findOneAndUpdate(
      { _id: id },
      {
        status: ReturnStatus.REFUNDED,
        refundId,
      },
    );
  }

  private async restockInventory(productId: string, sku: string, quantity: number) {
    const product = await this.productsRepository.findOne({ _id: productId });
    const variantIndex = product.variants.findIndex(v => v.sku === sku);

    if (variantIndex !== -1) {
      product.variants[variantIndex].stock += quantity;
      await this.productsRepository.findOneAndUpdate(
        { _id: productId },
        { variants: product.variants },
      );
    }
  }
}
