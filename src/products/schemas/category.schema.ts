import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../common/database/abstract.schema';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category extends AbstractDocument {
  @Prop({ required: true })
  name: string;

  @Prop()
  image?: string;

  @Prop({ type: Types.ObjectId, ref: 'Category' })
  parentCategory?: Types.ObjectId;

  @Prop({ default: true })
  isCodAvailable: boolean;

  @Prop({ default: true })
  isActive: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
