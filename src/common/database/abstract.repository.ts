import { Logger, NotFoundException } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { Repository } from './repository.interface';

export abstract class AbstractRepository<TDocument> implements Repository<TDocument> {
  protected abstract readonly logger: Logger;

  constructor(
    protected readonly model: mongoose.Model<TDocument>,
    private readonly connection: mongoose.Connection,
  ) {}

  async create(
    document: Omit<TDocument, '_id'>,
    options?: mongoose.SaveOptions,
  ): Promise<TDocument> {
    const createdDocument = new this.model({
      ...document,
      _id: new mongoose.Types.ObjectId(),
    });
    return (
      await createdDocument.save(options)
    ).toJSON() as unknown as TDocument;
  }

  async findOne(filterQuery: any): Promise<TDocument> {
    const document = await this.model.findOne(filterQuery, {}, { lean: true });
    if (!document) {
      this.logger.warn('Document not found with filterQuery', filterQuery);
      throw new NotFoundException('Document not found.');
    }
    return document as unknown as TDocument;
  }

  async findOneAndUpdate(
    filterQuery: any,
    update: any,
  ): Promise<TDocument> {
    const document = await this.model.findOneAndUpdate(filterQuery, update, {
      lean: true,
      new: true,
    });
    if (!document) {
      this.logger.warn('Document not found with filterQuery', filterQuery);
      throw new NotFoundException('Document not found.');
    }
    return document as unknown as TDocument;
  }

  async upsert(
    filterQuery: any,
    document: Partial<TDocument>,
  ): Promise<TDocument> {
    return this.model.findOneAndUpdate(
      filterQuery,
      document as any,
      {
        lean: true,
        upsert: true,
        new: true,
      },
    ) as unknown as TDocument;
  }

  async find(filterQuery: any): Promise<TDocument[]> {
    return this.model.find(filterQuery, {}, { lean: true }) as unknown as TDocument[];
  }
}
