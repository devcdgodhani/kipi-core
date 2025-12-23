import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

export enum SupplierInvoiceStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

@Schema({ timestamps: true })
export class SupplierInvoice extends AbstractDocument {
  @Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
  supplier: Types.ObjectId;

  @Prop({ required: true })
  invoiceNumber: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  invoiceDate: Date;

  @Prop({ required: true })
  dueDate: Date;

  @Prop({ required: true, enum: SupplierInvoiceStatus, default: SupplierInvoiceStatus.PENDING })
  status: SupplierInvoiceStatus;

  @Prop()
  attachmentUrl?: string; // S3 or local path to uploaded PDF

  @Prop()
  notes?: string;
}

export const SupplierInvoiceSchema = SchemaFactory.createForClass(SupplierInvoice);
