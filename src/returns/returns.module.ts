import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReturnsService } from './returns.service';
import { ReturnsController, AdminReturnsController } from './returns.controller';
import { Return, ReturnSchema } from './schemas/return.schema';
import { ReturnsRepository } from './returns.repository';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Return.name, schema: ReturnSchema }]),
    OrdersModule,
    ProductsModule,
  ],
  controllers: [ReturnsController, AdminReturnsController],
  providers: [ReturnsService, ReturnsRepository],
  exports: [ReturnsService, ReturnsRepository],
})
export class ReturnsModule {}
