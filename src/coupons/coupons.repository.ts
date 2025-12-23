import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Coupon } from './schemas/coupon.schema';

@Injectable()
export class CouponsRepository extends AbstractRepository<Coupon> {
  protected readonly logger = new Logger(CouponsRepository.name);

  constructor(
    @InjectModel(Coupon.name) couponModel: Model<Coupon>,
    @InjectConnection() connection: Connection,
  ) {
    super(couponModel, connection);
  }
}
