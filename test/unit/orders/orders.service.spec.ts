import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from '../../../src/orders/orders.service';
import { OrdersRepository } from '../../../src/orders/orders.repository';
import { CartService } from '../../../src/cart/cart.service';
import { ProductsRepository } from '../../../src/products/products.repository';
import { ProductsService } from '../../../src/products/products.service';
import { NotificationService } from '../../../src/notifications/notification.service';
import { InvoiceService } from '../../../src/invoices/invoice.service';
import { UsersService } from '../../../src/users/users.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepository: any;
  let cartService: any;
  let productsRepository: any;
  let productsService: any;
  let notificationService: any;
  let invoiceService: any;
  let usersService: any;

  beforeEach(async () => {
    ordersRepository = {
      create: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };
    cartService = {
      getCart: jest.fn(),
      clearCart: jest.fn(),
    };
    productsRepository = {
      findOne: jest.fn(),
    };
    productsService = {
      adjustStock: jest.fn(),
    };
    notificationService = {
      sendInvoice: jest.fn(),
      notifyUser: jest.fn(),
    };
    invoiceService = {
      generateInvoice: jest.fn(),
    };
    usersService = {
      getUserById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: OrdersRepository, useValue: ordersRepository },
        { provide: CartService, useValue: cartService },
        { provide: ProductsRepository, useValue: productsRepository },
        { provide: ProductsService, useValue: productsService },
        { provide: NotificationService, useValue: notificationService },
        { provide: InvoiceService, useValue: invoiceService },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createOrder', () => {
    it('should create an order successfully', async () => {
      const userId = 'user123';
      const createOrderDto = {
        shippingAddress: {
             street: '123 St',
             city: 'City',
             state: 'State',
             pincode: '123456',
             country: 'IN'
        },
        paymentMethod: 'COD' as any,
      };

      cartService.getCart.mockResolvedValue({
        items: [{ product: 'prod1', quantity: 1, price: 100, sku: 'SKU1' }],
        totalAmount: 100,
      });

      productsRepository.findOne.mockResolvedValue({ _id: 'prod1', name: 'Product 1', isCodAvailable: true });
      ordersRepository.create.mockResolvedValue({ _id: 'order1', ...createOrderDto, status: 'Pending' });

      const result = await service.createOrder(userId, createOrderDto);
      expect(result).toBeDefined();
      expect(ordersRepository.create).toHaveBeenCalled();
      expect(productsService.adjustStock).toHaveBeenCalled();
      expect(cartService.clearCart).toHaveBeenCalledWith(userId);
    });

    it('should throw error if cart is empty', async () => {
        cartService.getCart.mockResolvedValue({ items: [] });
        await expect(service.createOrder('user1', {} as any)).rejects.toThrow();
    });
  });
});
