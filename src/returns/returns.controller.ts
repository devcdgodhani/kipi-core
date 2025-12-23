import { Controller, Get, Post, Body, Patch, Param, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReturnsService } from './returns.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { ReturnStatus } from './schemas/return.schema';

@ApiTags('Returns')
@ApiBearerAuth()
@Controller('returns')
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post()
  @ApiOperation({ summary: 'Create return request' })
  @ApiResponse({ status: 201, description: 'Return request created' })
  create(@Request() req: any, @Body() createReturnDto: CreateReturnDto) {
    return this.returnsService.create(req.user?.sub, createReturnDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get my return requests' })
  @ApiResponse({ status: 200, description: 'List of return requests' })
  getMyReturns(@Request() req: any) {
    return this.returnsService.getMyReturns(req.user?.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get return request by ID' })
  @ApiResponse({ status: 200, description: 'Return request details' })
  getReturnById(@Param('id') id: string) {
    return this.returnsService.getReturnById(id);
  }
}

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin/returns')
export class AdminReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all return requests' })
  @ApiQuery({ name: 'status', required: false, enum: ReturnStatus })
  @ApiResponse({ status: 200, description: 'List of all returns' })
  getAllReturns(@Query() filters: any) {
    return this.returnsService.getAllReturns(filters);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve return request' })
  @ApiResponse({ status: 200, description: 'Return approved' })
  approveReturn(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { comment?: string },
  ) {
    return this.returnsService.approveReturn(id, req.user?.sub, body.comment);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject return request' })
  @ApiResponse({ status: 200, description: 'Return rejected' })
  rejectReturn(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { comment: string },
  ) {
    return this.returnsService.rejectReturn(id, req.user?.sub, body.comment);
  }

  @Patch(':id/refund')
  @ApiOperation({ summary: 'Mark return as refunded' })
  @ApiResponse({ status: 200, description: 'Return marked as refunded' })
  markAsRefunded(@Param('id') id: string, @Body() body: { refundId: string }) {
    return this.returnsService.markAsRefunded(id, body.refundId);
  }
}
