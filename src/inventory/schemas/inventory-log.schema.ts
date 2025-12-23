import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

export enum InventoryMovementType {
  IN = 'IN',
  OUT = 'OUT',
}

export enum InventoryMovementReason {
  ORDER_PLACED = 'Order Placed',
  ORDER_CANCELLED = 'Order Cancelled',
  RETURN_RESTOCK = 'Return Restock',
  MANUAL_ADJUSTMENT = 'Manual Adjustment',
  NEW_STOCK = 'New Stock',
  DAMAGED = 'Damaged/Expired',
}

@Schema({ timestamps: true })
export class InventoryLog extends AbstractDocument {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ type: String, enum: InventoryMovementType, required: true })
  type: InventoryMovementType;

  @Prop({ type: String, enum: InventoryMovementReason, required: true })
  reason: InventoryMovementReason;

  @Prop()
  referenceId?: string; // Order ID, Return ID, etc.

  @Prop()
  note?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  performedBy?: Types.ObjectId;
}

export const InventoryLogSchema = SchemaFactory.createForClass(InventoryLog);
InventoryLogSchema.index({ product: 1, sku: 1, createdAt: -1 });
