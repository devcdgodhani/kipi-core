import { Test, TestingModule } from '@nestjs/testing';
import { SuppliersService } from '../../../src/suppliers/suppliers.service';
import { SuppliersRepository } from '../../../src/suppliers/suppliers.repository';
import { ProductsRepository } from '../../../src/products/products.repository';

describe('SuppliersService', () => {
  let service: SuppliersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuppliersService,
        { provide: SuppliersRepository, useValue: { create: jest.fn(), find: jest.fn(), findOne: jest.fn() } },
        { provide: ProductsRepository, useValue: { find: jest.fn() } }, // Assuming it might check products
      ],
    }).compile();

    service = module.get<SuppliersService>(SuppliersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
