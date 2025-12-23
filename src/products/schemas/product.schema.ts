import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

export class Specification {
  @Prop({ required: true })
  key: string;

  @Prop({ required: true })
  value: string;
}

export class ProductVariant {
  @Prop({ required: true, unique: true })
  sku: string;

  @Prop({ type: Map, of: String })
  attributes: Map<string, string>; // e.g., { Color: 'Red', Size: 'M' }

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  mrp: number;

  @Prop({ default: 0 })
  stock: number;

  @Prop({ type: [String], default: [] })
  images: string[];
}

@Schema({ timestamps: true })
export class Product extends AbstractDocument {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  brand?: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  category: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Supplier' })
  supplier?: Types.ObjectId;

  @Prop({ default: true })
  isCodAvailable: boolean;

  @Prop({ type: [Specification], default: [] })
  specifications: Specification[];

  @Prop({ type: [ProductVariant], default: [] })
  variants: ProductVariant[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  totalSold: number;

  @Prop({ default: 0 })
  averageRating: number;

  @Prop({ default: 0 })
  reviewCount: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
