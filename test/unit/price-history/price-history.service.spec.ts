import { Test, TestingModule } from '@nestjs/testing';
import { PriceHistoryService } from '../../../src/price-history/price-history.service';
import { PriceHistoryRepository } from '../../../src/price-history/price-history.repository';

describe('PriceHistoryService', () => {
  let service: PriceHistoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PriceHistoryService,
        { provide: PriceHistoryRepository, useValue: { create: jest.fn(), find: jest.fn() } },
      ],
    }).compile();

    service = module.get<PriceHistoryService>(PriceHistoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
