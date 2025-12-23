import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

export enum ReturnStatus {
  REQUESTED = 'Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  PICKED_UP = 'PickedUp',
  RECEIVED = 'Received',
  REFUNDED = 'Refunded',
}

export enum ReturnReason {
  DEFECTIVE = 'Defective Product',
  WRONG_ITEM = 'Wrong Item Received',
  NOT_AS_DESCRIBED = 'Not as Described',
  SIZE_ISSUE = 'Size/Fit Issue',
  QUALITY_ISSUE = 'Quality Issue',
  CHANGED_MIND = 'Changed Mind',
  OTHER = 'Other',
}

@Schema({ timestamps: true })
export class Return extends AbstractDocument {
  @Prop({ type: Types.ObjectId, ref: 'Order', required: true })
  order: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  customer: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ type: String, enum: ReturnReason, required: true })
  reason: ReturnReason;

  @Prop()
  description?: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: String, enum: ReturnStatus, default: ReturnStatus.REQUESTED })
  status: ReturnStatus;

  @Prop()
  adminComment?: string;

  @Prop()
  refundAmount?: number;

  @Prop()
  refundId?: string;

  @Prop()
  approvedBy?: string;

  @Prop()
  approvedAt?: Date;
}

export const ReturnSchema = SchemaFactory.createForClass(Return);
