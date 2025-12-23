import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

export enum PayoutStatus {
  PENDING = 'Pending',
  PROCESSED = 'Processed',
  PAID = 'Paid',
  FAILED = 'Failed',
}

@Schema({ timestamps: true })
export class Payout extends AbstractDocument {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  reseller: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ type: [Types.ObjectId], ref: 'Order', required: true })
  orders: Types.ObjectId[];

  @Prop({ type: String, enum: PayoutStatus, default: PayoutStatus.PENDING })
  status: PayoutStatus;

  @Prop()
  transactionId?: string;

  @Prop()
  paymentMethod?: string; // e.g., 'Bank Transfer', 'UPI'

  @Prop()
  processedAt?: Date;

  @Prop()
  notes?: string;
}

export const PayoutSchema = SchemaFactory.createForClass(Payout);
