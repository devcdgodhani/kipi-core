import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvoiceService } from './invoice.service';
import type { Response } from 'express';

@ApiTags('Invoices')
@ApiBearerAuth()
@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Get(':orderId')
  @ApiOperation({ summary: 'Download order invoice PDF' })
  @ApiResponse({ status: 200, description: 'Invoice PDF' })
  async downloadInvoice(@Param('orderId') orderId: string, @Res() res: Response) {
    const buffer = await this.invoiceService.generateInvoice(orderId);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=invoice-${orderId}.pdf`,
      'Content-Length': buffer.length,
    });

    res.end(buffer);
  }
}
