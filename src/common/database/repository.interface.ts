import * as mongoose from 'mongoose';

export interface Repository<T> {
  create(document: Omit<T, '_id'>): Promise<T>;
  findOne(filterQuery: any): Promise<T>;
  findOneAndUpdate(
    filterQuery: any,
    update: any,
  ): Promise<T>;
  upsert(filterQuery: any, document: Partial<T>): Promise<T>;
  find(filterQuery: any): Promise<T[]>;
}
