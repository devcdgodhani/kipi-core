import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { InventoryLog } from './schemas/inventory-log.schema';

@Injectable()
export class InventoryRepository extends AbstractRepository<InventoryLog> {
  protected readonly logger = new Logger(InventoryRepository.name);

  constructor(
    @InjectModel(InventoryLog.name) inventoryLogModel: Model<InventoryLog>,
    @InjectConnection() connection: Connection,
  ) {
    super(inventoryLogModel, connection);
  }
}
