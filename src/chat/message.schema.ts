import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../common/database/abstract.schema';

@Schema({ versionKey: false })
export class Message extends AbstractDocument {
  @Prop()
  content: string;

  @Prop()
  email: string;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
