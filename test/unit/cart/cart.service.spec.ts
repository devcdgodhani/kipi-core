import { Test, TestingModule } from '@nestjs/testing';
import { CartService } from '../../../src/cart/cart.service';
import { CartRepository } from '../../../src/cart/cart.repository';
import { ProductsRepository } from '../../../src/products/products.repository';

describe('CartService', () => {
  let service: CartService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: CartRepository, useValue: { findOne: jest.fn(), create: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: ProductsRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
