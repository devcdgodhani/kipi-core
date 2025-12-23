import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { ReviewsModule } from './reviews/reviews.module';
import { CouponsModule } from './coupons/coupons.module';
import { ReturnsModule } from './returns/returns.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { EmailModule } from './email/email.module';
import { NotificationModule } from './notifications/notification.module';
import { InvoiceModule } from './invoices/invoice.module';
import { InventoryModule } from './inventory/inventory.module';
import { PayoutsModule } from './payouts/payouts.module';
import { PriceHistoryModule } from './price-history/price-history.module';
import { LogisticsModule } from './logistics/logistics.module';

import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './common/cron/cron.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    RedisModule,
    AuthModule,
    EmailModule,
    NotificationModule,
    InventoryModule,
    PayoutsModule,
    PriceHistoryModule,
    LogisticsModule,
    ChatModule,
    RolesModule,
    UsersModule,
    SuppliersModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    WishlistModule,
    ReviewsModule,
    CouponsModule,
    ReturnsModule,
    AnalyticsModule,
    InvoiceModule,
  ],
  controllers: [AppController],
  providers: [AppService, CronService],
})
export class AppModule {}
