import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { AbstractRepository } from '../common/database/abstract.repository';
import { Review } from './schemas/review.schema';

@Injectable()
export class ReviewsRepository extends AbstractRepository<Review> {
  protected readonly logger = new Logger(ReviewsRepository.name);

  constructor(
    @InjectModel(Review.name) reviewModel: Model<Review>,
    @InjectConnection() connection: Connection,
  ) {
    super(reviewModel, connection);
  }
}
