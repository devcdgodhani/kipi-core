import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Cart } from './schemas/cart.schema';

@Injectable()
export class CartRepository extends AbstractRepository<Cart> {
  protected readonly logger = new Logger(CartRepository.name);

  constructor(
    @InjectModel(Cart.name) cartModel: Model<Cart>,
    @InjectConnection() connection: Connection,
  ) {
    super(cartModel, connection);
  }
}
