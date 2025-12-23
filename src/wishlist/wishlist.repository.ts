import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Wishlist } from './schemas/wishlist.schema';

@Injectable()
export class WishlistRepository extends AbstractRepository<Wishlist> {
  protected readonly logger = new Logger(WishlistRepository.name);

  constructor(
    @InjectModel(Wishlist.name) wishlistModel: Model<Wishlist>,
    @InjectConnection() connection: Connection,
  ) {
    super(wishlistModel, connection);
  }
}
