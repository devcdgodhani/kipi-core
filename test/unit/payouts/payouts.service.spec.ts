import { Test, TestingModule } from '@nestjs/testing';
import { PayoutsService } from '../../../src/payouts/payouts.service';
import { PayoutsRepository } from '../../../src/payouts/payouts.repository';
import { OrdersRepository } from '../../../src/orders/orders.repository';
import { UsersRepository } from '../../../src/users/users.repository';

describe('PayoutsService', () => {
  let service: PayoutsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayoutsService,
        { provide: PayoutsRepository, useValue: { create: jest.fn(), find: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: OrdersRepository, useValue: { find: jest.fn(), findOneAndUpdate: jest.fn() } },
        { provide: UsersRepository, useValue: { findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<PayoutsService>(PayoutsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
