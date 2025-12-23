import { Test, TestingModule } from '@nestjs/testing';
import { WishlistService } from '../../../src/wishlist/wishlist.service';
import { WishlistRepository } from '../../../src/wishlist/wishlist.repository';
import { ProductsRepository } from '../../../src/products/products.repository';

describe('WishlistService', () => {
  let service: WishlistService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistService,
        { provide: WishlistRepository, useValue: { findOne: jest.fn(), create: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: ProductsRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<WishlistService>(WishlistService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
