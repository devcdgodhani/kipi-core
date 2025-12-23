import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Role } from './schemas/role.schema';

@Injectable()
export class RolesRepository extends AbstractRepository<Role> {
  protected readonly logger = new Logger(RolesRepository.name);

  constructor(
    @InjectModel(Role.name) roleModel: Model<Role>,
    @InjectConnection() connection: Connection,
  ) {
    super(roleModel, connection);
  }

  async findOneAndDelete(filterQuery: any): Promise<Role | null> {
    const document = await this.model.findOneAndDelete(filterQuery, { lean: true });
    if (!document) {
      this.logger.warn('Document not found with filterQuery', filterQuery);
      return null;
    }
    return document as unknown as Role;
  }
}

