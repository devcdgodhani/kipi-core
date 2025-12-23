import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin/inventory-logs')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get inventory history for a product' })
  @ApiQuery({ name: 'sku', required: false })
  @ApiResponse({ status: 200, description: 'Inventory logs' })
  getProductHistory(
    @Param('productId') productId: string,
    @Query('sku') sku?: string,
  ) {
    return this.inventoryService.getProductHistory(productId, sku);
  }

  @Get()
  @ApiOperation({ summary: 'Get all inventory logs' })
  @ApiResponse({ status: 200, description: 'All inventory logs' })
  getAllLogs() {
    return this.inventoryService.getAllLogs();
  }
}
