import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from '../../../src/reviews/reviews.service';
import { ReviewsRepository } from '../../../src/reviews/reviews.repository';
import { ProductsRepository } from '../../../src/products/products.repository';
import { OrdersRepository } from '../../../src/orders/orders.repository';

describe('ReviewsService', () => {
  let service: ReviewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: ReviewsRepository, useValue: { create: jest.fn(), find: jest.fn() } },
        { provide: ProductsRepository, useValue: { findOne: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: OrdersRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
