import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';

export enum SupplierType {
  MANUFACTURER = 'Manufacturer',
  WHOLESALER = 'Wholesaler',
  OWN_PRODUCTION = 'Own Production',
}

@Schema({ timestamps: true })
export class Supplier extends AbstractDocument {
  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: SupplierType, required: true })
  type: SupplierType;

  @Prop()
  contactPerson?: string;

  @Prop()
  email?: string;

  @Prop()
  phone?: string;

  @Prop()
  address?: string;

  @Prop()
  pincode?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);
