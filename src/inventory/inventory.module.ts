import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { InventoryLog, InventoryLogSchema } from './schemas/inventory-log.schema';
import { InventoryRepository } from './inventory.repository';

@Global() // Global so it can be easily used by Products, Orders, Returns
@Module({
  imports: [
    MongooseModule.forFeature([{ name: InventoryLog.name, schema: InventoryLogSchema }]),
  ],
  controllers: [InventoryController],
  providers: [InventoryService, InventoryRepository],
  exports: [InventoryService],
})
export class InventoryModule {}
