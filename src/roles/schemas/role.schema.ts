import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';

export enum Permission {
  // User Management
  USER_CREATE = 'USER_CREATE',
  USER_READ = 'USER_READ',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  USER_BLOCK = 'USER_BLOCK',

  // Product Management
  PRODUCT_CREATE = 'PRODUCT_CREATE',
  PRODUCT_READ = 'PRODUCT_READ',
  PRODUCT_UPDATE = 'PRODUCT_UPDATE',
  PRODUCT_DELETE = 'PRODUCT_DELETE',

  // Inventory Management
  INVENTORY_CREATE = 'INVENTORY_CREATE',
  INVENTORY_READ = 'INVENTORY_READ',
  INVENTORY_UPDATE = 'INVENTORY_UPDATE',
  INVENTORY_DELETE = 'INVENTORY_DELETE',

  // Order Management
  ORDER_CREATE = 'ORDER_CREATE',
  ORDER_READ = 'ORDER_READ',
  ORDER_UPDATE = 'ORDER_UPDATE',
  ORDER_DELETE = 'ORDER_DELETE',
  ORDER_MANAGE_STATUS = 'ORDER_MANAGE_STATUS',

  // Payment Management
  PAYMENT_READ = 'PAYMENT_READ',
  PAYMENT_MANAGE = 'PAYMENT_MANAGE',

  // Analytics & Reports
  ANALYTICS_VIEW = 'ANALYTICS_VIEW',
  REPORTS_GENERATE = 'REPORTS_GENERATE',

  // Role Management
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_READ = 'ROLE_READ',
  ROLE_UPDATE = 'ROLE_UPDATE',
  ROLE_DELETE = 'ROLE_DELETE',

  // Supplier Management
  SUPPLIER_CREATE = 'SUPPLIER_CREATE',
  SUPPLIER_READ = 'SUPPLIER_READ',
  SUPPLIER_UPDATE = 'SUPPLIER_UPDATE',
  SUPPLIER_DELETE = 'SUPPLIER_DELETE',

  // Coupon Management
  COUPON_CREATE = 'COUPON_CREATE',
  COUPON_READ = 'COUPON_READ',
  COUPON_UPDATE = 'COUPON_UPDATE',
  COUPON_DELETE = 'COUPON_DELETE',

  // Review Management
  REVIEW_MODERATE = 'REVIEW_MODERATE',
  REVIEW_DELETE = 'REVIEW_DELETE',

  // WhatsApp Management
  WHATSAPP_MANAGE = 'WHATSAPP_MANAGE',
}

@Schema({ timestamps: true })
export class Role extends AbstractDocument {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ type: [String], enum: Permission, default: [] })
  permissions: Permission[];

  @Prop({ default: '' })
  description: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const RoleSchema = SchemaFactory.createForClass(Role);
