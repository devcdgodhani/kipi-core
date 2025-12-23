import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from '../../../src/products/products.service';
import { ProductsRepository } from '../../../src/products/products.repository';
import { CategoriesRepository } from '../../../src/products/categories.repository';
import { InventoryService } from '../../../src/inventory/inventory.service';

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: ProductsRepository, useValue: { create: jest.fn(), find: jest.fn(), findOne: jest.fn() } },
        { provide: CategoriesRepository, useValue: { create: jest.fn(), find: jest.fn() } },
        { provide: InventoryService, useValue: { logMovement: jest.fn() } },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
