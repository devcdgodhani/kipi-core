import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { PriceHistory } from './schemas/price-history.schema';

@Injectable()
export class PriceHistoryRepository extends AbstractRepository<PriceHistory> {
  protected readonly logger = new Logger(PriceHistoryRepository.name);

  constructor(
    @InjectModel(PriceHistory.name) priceHistoryModel: Model<PriceHistory>,
    @InjectConnection() connection: Connection,
  ) {
    super(priceHistoryModel, connection);
  }
}
