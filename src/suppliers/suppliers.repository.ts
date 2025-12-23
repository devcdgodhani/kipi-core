import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Supplier } from './schemas/supplier.schema';

@Injectable()
export class SuppliersRepository extends AbstractRepository<Supplier> {
  protected readonly logger = new Logger(SuppliersRepository.name);

  constructor(
    @InjectModel(Supplier.name) supplierModel: Model<Supplier>,
    @InjectConnection() connection: Connection,
  ) {
    super(supplierModel, connection);
  }
}
