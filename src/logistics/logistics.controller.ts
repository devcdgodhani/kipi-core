import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LogisticsService } from './logistics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Logistics')
@ApiBearerAuth()
@Controller('logistics')
export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  @Get('serviceability')
  @ApiOperation({ summary: 'Check delivery serviceability for pincode' })
  @ApiQuery({ name: 'pincode', required: true })
  @ApiResponse({ status: 200, description: 'Serviceability details' })
  checkServiceability(@Query('pincode') pincode: string) {
    return this.logisticsService.checkServiceability(pincode);
  }

  @Post('ship/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create shipment for order (Admin)' })
  @ApiResponse({ status: 201, description: 'Shipment created' })
  createShipment(@Param('orderId') orderId: string) {
    return this.logisticsService.createShipment(orderId);
  }

  @Get('track/:trackingId')
  @ApiOperation({ summary: 'Track shipment' })
  @ApiResponse({ status: 200, description: 'Tracking status' })
  trackShipment(@Param('trackingId') trackingId: string) {
    return this.logisticsService.trackShipment(trackingId);
  }
}
