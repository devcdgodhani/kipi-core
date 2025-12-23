import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository';
import { ProductsRepository } from '../products/products.repository';
import { OrdersRepository } from '../orders/orders.repository';
import { ReturnsRepository } from '../returns/returns.repository';
import { OrderStatus, PaymentStatus } from '../orders/schemas/order.schema';
import { ReturnStatus } from '../returns/schemas/return.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly ordersRepository: OrdersRepository,
    private readonly returnsRepository: ReturnsRepository,
  ) {}

  async getDashboardStats() {
    const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
      this.usersRepository.find({}).then(users => users.length),
      this.productsRepository.find({ isActive: true }).then(products => products.length),
      this.ordersRepository.find({}).then(orders => orders.length),
      this.ordersRepository.find({}),
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const pendingOrders = orders.filter(o => o.status === OrderStatus.PENDING).length;
    const deliveredOrders = orders.filter(o => o.status === OrderStatus.DELIVERED).length;

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    };
  }

  async getSalesReport(startDate?: Date, endDate?: Date) {
    const query: any = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = startDate;
      if (endDate) query.createdAt.$lte = endDate;
    }

    const orders = await this.ordersRepository.find(query);

    const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;
    const paidOrders = orders.filter(o => o.paymentStatus === PaymentStatus.PAID);
    const totalPaidAmount = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Group by date
    const salesByDate: Record<string, { orders: number; revenue: number }> = {};
    orders.forEach(order => {
      // Extract date from MongoDB ObjectId timestamp
      const timestamp = parseInt(order._id.toString().substring(0, 8), 16) * 1000;
      const date = new Date(timestamp).toISOString().split('T')[0];
      if (!salesByDate[date]) {
        salesByDate[date] = { orders: 0, revenue: 0 };
      }
      salesByDate[date].orders++;
      salesByDate[date].revenue += order.totalAmount;
    });

    return {
      totalSales,
      totalOrders,
      totalPaidAmount,
      averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
      salesByDate,
    };
  }

  async getTopProducts(limit: number = 10) {
    const orders = await this.ordersRepository.find({ status: OrderStatus.DELIVERED });

    const productSales: Record<string, { productId: string; name: string; quantity: number; revenue: number }> = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        const key = item.product.toString();
        if (!productSales[key]) {
          productSales[key] = {
            productId: key,
            name: item.productName,
            quantity: 0,
            revenue: 0,
          };
        }
        productSales[key].quantity += item.quantity;
        productSales[key].revenue += item.totalPrice;
      });
    });

    return Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  async getInventoryReport() {
    const products = await this.productsRepository.find({ isActive: true });

    let totalStock = 0;
    let lowStockProducts = 0;
    let outOfStockProducts = 0;
    const lowStockThreshold = 10;

    const inventoryDetails = products.map(product => {
      const totalProductStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
      totalStock += totalProductStock;

      const isLowStock = product.variants.some(v => v.stock > 0 && v.stock <= lowStockThreshold);
      const isOutOfStock = product.variants.every(v => v.stock === 0);

      if (isLowStock) lowStockProducts++;
      if (isOutOfStock) outOfStockProducts++;

      return {
        productId: product._id,
        name: product.name,
        totalStock: totalProductStock,
        variants: product.variants.map(v => ({
          sku: v.sku,
          stock: v.stock,
          price: v.price,
        })),
        status: isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock',
      };
    });

    return {
      totalProducts: products.length,
      totalStock,
      lowStockProducts,
      outOfStockProducts,
      inventoryDetails: inventoryDetails.filter(i => i.status !== 'In Stock'), // Show only problematic items
    };
  }

  async getReturnAnalytics() {
    const returns = await this.returnsRepository.find({});

    const totalReturns = returns.length;
    const approvedReturns = returns.filter(r => r.status === ReturnStatus.APPROVED).length;
    const rejectedReturns = returns.filter(r => r.status === ReturnStatus.REJECTED).length;
    const pendingReturns = returns.filter(r => r.status === ReturnStatus.REQUESTED).length;

    // Group by reason
    const returnsByReason: Record<string, number> = {};
    returns.forEach(ret => {
      returnsByReason[ret.reason] = (returnsByReason[ret.reason] || 0) + 1;
    });

    const totalRefundAmount = returns
      .filter(r => r.status === ReturnStatus.REFUNDED)
      .reduce((sum, r) => sum + (r.refundAmount || 0), 0);

    return {
      totalReturns,
      approvedReturns,
      rejectedReturns,
      pendingReturns,
      returnsByReason,
      totalRefundAmount,
      returnRate: totalReturns > 0 ? (totalReturns / (await this.ordersRepository.find({})).length) * 100 : 0,
    };
  }

  async getUserAnalytics() {
    const users = await this.usersRepository.find({});
    const orders = await this.ordersRepository.find({});

    const activeUsers = users.filter(u => u.isActive).length;
    const blockedUsers = users.filter(u => !u.isActive).length;

    // Users with orders
    const usersWithOrders = new Set(orders.map(o => o.customer.toString())).size;

    return {
      totalUsers: users.length,
      activeUsers,
      blockedUsers,
      usersWithOrders,
      conversionRate: users.length > 0 ? (usersWithOrders / users.length) * 100 : 0,
    };
  }
}
