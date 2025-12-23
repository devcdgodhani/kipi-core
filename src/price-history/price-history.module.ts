import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PriceHistoryService } from './price-history.service';
import { PriceHistory, PriceHistorySchema } from './schemas/price-history.schema';
import { PriceHistoryRepository } from './price-history.repository';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([{ name: PriceHistory.name, schema: PriceHistorySchema }]),
  ],
  providers: [PriceHistoryService, PriceHistoryRepository],
  exports: [PriceHistoryService],
})
export class PriceHistoryModule {}
