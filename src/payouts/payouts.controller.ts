import { Controller, Get, Post, Patch, Body, Param, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PayoutsService } from './payouts.service';
import { PayoutStatus } from './schemas/payout.schema';

@ApiTags('Payouts')
@ApiBearerAuth()
@Controller('payouts')
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Post('request')
  @ApiOperation({ summary: 'Request payout for eligible orders' })
  @ApiResponse({ status: 201, description: 'Payout request created' })
  createPayoutRequest(@Request() req: any) {
    return this.payoutsService.createPayoutRequest(req.user?.sub);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my payouts' })
  @ApiResponse({ status: 200, description: 'List of payouts' })
  getMyPayouts(@Request() req: any) {
    return this.payoutsService.getResellerPayouts(req.user?.sub);
  }

  @Get('eligible-orders')
  @ApiOperation({ summary: 'Get eligible orders for payout' })
  @ApiResponse({ status: 200, description: 'List of eligible orders' })
  getEligibleOrders(@Request() req: any) {
    return this.payoutsService.getEligibleOrders(req.user?.sub);
  }
}

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin/payouts')
export class AdminPayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all payouts' })
  @ApiQuery({ name: 'status', required: false, enum: PayoutStatus })
  @ApiResponse({ status: 200, description: 'List of all payouts' })
  getAllPayouts(@Query() filters: any) {
    return this.payoutsService.getAllPayouts(filters);
  }

  @Patch(':id/process')
  @ApiOperation({ summary: 'Process payout (Mark as Paid)' })
  @ApiResponse({ status: 200, description: 'Payout processed' })
  processPayout(
    @Param('id') id: string,
    @Body() body: { transactionId: string; notes?: string },
  ) {
    return this.payoutsService.processPayout(id, body.transactionId, body.notes);
  }
}
