import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceService } from '../../../src/invoices/invoice.service';
import { OrdersRepository } from '../../../src/orders/orders.repository';
import { ProductsRepository } from '../../../src/products/products.repository';

describe('InvoiceService', () => {
  let service: InvoiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvoiceService,
        { provide: OrdersRepository, useValue: { findOne: jest.fn() } },
        { provide: ProductsRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<InvoiceService>(InvoiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
