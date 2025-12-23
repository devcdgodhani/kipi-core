import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';

export enum CouponType {
  PERCENTAGE = 'Percentage',
  FLAT = 'Flat',
}

@Schema({ timestamps: true })
export class Coupon extends AbstractDocument {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ type: String, enum: CouponType, required: true })
  type: CouponType;

  @Prop({ required: true })
  value: number;

  @Prop({ default: 0 })
  minOrderValue: number;

  @Prop()
  maxDiscount?: number;

  @Prop({ required: true })
  validFrom: Date;

  @Prop({ required: true })
  validUntil: Date;

  @Prop()
  usageLimit?: number;

  @Prop({ default: 0 })
  usedCount: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  description?: string;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);
