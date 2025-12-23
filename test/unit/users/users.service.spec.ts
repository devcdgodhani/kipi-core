import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../../src/users/users.service';
import { UsersRepository } from '../../../src/users/users.repository';
import { RolesRepository } from '../../../src/roles/roles.repository';
import { JwtService } from '@nestjs/jwt';
import { RolesService } from '../../../src/roles/roles.service';
import { EmailService } from '../../../src/email/email.service';
import { ConfigService } from '@nestjs/config';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: any;

  beforeEach(async () => {
    usersRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: RolesRepository, useValue: { findOne: jest.fn().mockResolvedValue({ _id: 'role123', name: 'Customer' }) } },
        { provide: JwtService, useValue: { sign: jest.fn(() => 'token') } },
        // RolesService might not be needed if not injected, but keeping for safety if used elsewhere
        { provide: RolesService, useValue: { getRoleByName: jest.fn() } },
        { provide: EmailService, useValue: { sendWelcomeEmail: jest.fn(), sendOtpEmail: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerDto = {
        name: 'Test',
        email: 'test@example.com',
        password: 'password',
        phone: '1234567890',
      };

      usersRepository.findOne.mockResolvedValue(null);
      usersRepository.create.mockResolvedValue({ ...registerDto, _id: '123', isActive: true });

      const result = await service.register(registerDto);
      expect(result).toBeDefined();
      expect(result.userId).toBeDefined();
      expect(usersRepository.create).toHaveBeenCalled();
    });
  });
});
