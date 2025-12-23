import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from '../../../src/inventory/inventory.service';
import { InventoryRepository } from '../../../src/inventory/inventory.repository';

describe('InventoryService', () => {
  let service: InventoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        { provide: InventoryRepository, useValue: { create: jest.fn(), find: jest.fn() } },
      ],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
