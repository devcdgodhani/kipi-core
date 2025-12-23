import { Injectable } from '@nestjs/common';
import { PriceHistoryRepository } from './price-history.repository';

@Injectable()
export class PriceHistoryService {
  constructor(private readonly priceHistoryRepository: PriceHistoryRepository) {}

  async logPriceChange(
    productId: string,
    variantSku: string | undefined,
    oldPrice: number,
    newPrice: number,
    priceType: 'selling_price' | 'supplier_price' | 'mrp',
    changedBy: string,
    reason?: string,
  ) {
    return this.priceHistoryRepository.create({
      product: productId,
      variantSku,
      oldPrice,
      newPrice,
      priceType,
      changedBy,
      reason,
    } as any);
  }

  async getProductPriceHistory(productId: string) {
    return this.priceHistoryRepository.find({ product: productId });
  }
}
