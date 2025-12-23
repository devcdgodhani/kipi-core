import { Test, TestingModule } from '@nestjs/testing';
import { RolesService } from '../../../src/roles/roles.service';
import { RolesRepository } from '../../../src/roles/roles.repository';

describe('RolesService', () => {
  let service: RolesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: RolesRepository, useValue: { create: jest.fn(), find: jest.fn(), findOne: jest.fn() } },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
