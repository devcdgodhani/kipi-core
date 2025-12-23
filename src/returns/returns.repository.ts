import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Return } from './schemas/return.schema';

@Injectable()
export class ReturnsRepository extends AbstractRepository<Return> {
  protected readonly logger = new Logger(ReturnsRepository.name);

  constructor(
    @InjectModel(Return.name) returnModel: Model<Return>,
    @InjectConnection() connection: Connection,
  ) {
    super(returnModel, connection);
  }
}
