import { Injectable } from '@nestjs/common';
import { InventoryRepository } from './inventory.repository';
import { InventoryMovementType, InventoryMovementReason } from './schemas/inventory-log.schema';

@Injectable()
export class InventoryService {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  async logMovement(
    productId: string,
    sku: string,
    quantity: number, // Absolute value
    type: InventoryMovementType,
    reason: InventoryMovementReason,
    referenceId?: string,
    performedBy?: string,
    note?: string,
  ) {
    return this.inventoryRepository.create({
      product: productId,
      sku,
      quantity,
      type,
      reason,
      referenceId,
      performedBy,
      note,
    } as any);
  }

  async getProductHistory(productId: string, sku?: string) {
    const query: any = { product: productId };
    if (sku) {
      query.sku = sku;
    }
    return this.inventoryRepository.find(query);
  }

  async getAllLogs(limit: number = 100) {
    // Note: AbstractRepository find is basic, real implementation would use .limit()
    // For now returning all filtered by reasonable usage
    return this.inventoryRepository.find({});
  }
}
