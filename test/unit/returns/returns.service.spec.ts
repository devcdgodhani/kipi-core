import { Test, TestingModule } from '@nestjs/testing';
import { ReturnsService } from '../../../src/returns/returns.service';
import { ReturnsRepository } from '../../../src/returns/returns.repository';
import { OrdersRepository } from '../../../src/orders/orders.repository';
import { ProductsRepository } from '../../../src/products/products.repository';

describe('ReturnsService', () => {
  let service: ReturnsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReturnsService,
        { provide: ReturnsRepository, useValue: { create: jest.fn(), find: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: OrdersRepository, useValue: { findOne: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: ProductsRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<ReturnsService>(ReturnsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
