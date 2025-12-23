import { Test, TestingModule } from '@nestjs/testing';
import { CouponsService } from '../../../src/coupons/coupons.service';
import { CouponsRepository } from '../../../src/coupons/coupons.repository';

describe('CouponsService', () => {
  let service: CouponsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponsService,
        { provide: CouponsRepository, useValue: { create: jest.fn(), find: jest.fn(), findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<CouponsService>(CouponsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
