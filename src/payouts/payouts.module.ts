import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PayoutsService } from './payouts.service';
import { PayoutsController, AdminPayoutsController } from './payouts.controller';
import { Payout, PayoutSchema } from './schemas/payout.schema';
import { PayoutsRepository } from './payouts.repository';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Payout.name, schema: PayoutSchema }]),
    OrdersModule,
  ],
  controllers: [PayoutsController, AdminPayoutsController],
  providers: [PayoutsService, PayoutsRepository],
  exports: [PayoutsService],
})
export class PayoutsModule {}
