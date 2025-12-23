import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Payout } from './schemas/payout.schema';

@Injectable()
export class PayoutsRepository extends AbstractRepository<Payout> {
  protected readonly logger = new Logger(PayoutsRepository.name);

  constructor(
    @InjectModel(Payout.name) payoutModel: Model<Payout>,
    @InjectConnection() connection: Connection,
  ) {
    super(payoutModel, connection);
  }
}
