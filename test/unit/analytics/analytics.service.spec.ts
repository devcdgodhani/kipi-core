import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from '../../../src/analytics/analytics.service';
import { UsersRepository } from '../../../src/users/users.repository';
import { ProductsRepository } from '../../../src/products/products.repository';
import { OrdersRepository } from '../../../src/orders/orders.repository';
import { ReturnsRepository } from '../../../src/returns/returns.repository';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: UsersRepository, useValue: { find: jest.fn() } },
        { provide: ProductsRepository, useValue: { find: jest.fn() } },
        { provide: OrdersRepository, useValue: { find: jest.fn() } },
        { provide: ReturnsRepository, useValue: { find: jest.fn() } },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
