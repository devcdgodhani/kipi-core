import { Injectable, Logger } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { OrdersRepository } from '../orders/orders.repository';
import { ProductsRepository } from '../products/products.repository';

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async generateInvoice(orderId: string): Promise<Buffer> {
    const order = await this.ordersRepository.findOne({ _id: orderId });
    if (!order) {
      throw new Error('Order not found');
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this.generateHeader(doc);
      this.generateCustomerInformation(doc, order);
      this.generateInvoiceTable(doc, order);
      this.generateFooter(doc);

      doc.end();
    });
  }

  private generateHeader(doc: any) {
    doc
      .image('assets/logo.png', 50, 45, { width: 50 }) // Assuming a placeholder logo
      .fillColor('#444444')
      .fontSize(20)
      .text('Kipi Core', 110, 57)
      .fontSize(10)
      .text('E-commerce Platform', 200, 50, { align: 'right' })
      .text('123 Tech Street', 200, 65, { align: 'right' })
      .text('Bangalore, India, 560001', 200, 80, { align: 'right' })
      .moveDown();
  }

  private generateCustomerInformation(doc: any, order: any) {
    doc
      .fillColor('#444444')
      .fontSize(20)
      .text('Invoice', 50, 160);

    this.generateHr(doc, 185);

    const customerInformationTop = 200;

    doc
      .fontSize(10)
      .text('Invoice Number:', 50, customerInformationTop)
      .font('Helvetica-Bold')
      .text(order.orderNumber, 150, customerInformationTop)
      .font('Helvetica')
      .text('Invoice Date:', 50, customerInformationTop + 15)
      .text(new Date(order.createdAt).toLocaleDateString(), 150, customerInformationTop + 15)
      .text('Total Amount:', 50, customerInformationTop + 30)
      .text(`Rs. ${order.totalAmount}`, 150, customerInformationTop + 30)
      .font('Helvetica-Bold')
      .text(order.shippingAddress.name, 300, customerInformationTop)
      .font('Helvetica')
      .text(order.shippingAddress.street, 300, customerInformationTop + 15)
      .text(
        `${order.shippingAddress.city}, ${order.shippingAddress.state}, ${order.shippingAddress.pincode}`,
        300,
        customerInformationTop + 30,
      )
      .moveDown();

    this.generateHr(doc, 252);
  }

  private generateInvoiceTable(doc: any, order: any) {
    let i;
    const invoiceTableTop = 330;

    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      invoiceTableTop,
      'Item',
      'SKU',
      'Unit Cost',
      'Quantity',
      'Line Total',
    );
    this.generateHr(doc, invoiceTableTop + 20);
    doc.font('Helvetica');

    for (i = 0; i < order.items.length; i++) {
      const item = order.items[i];
      const position = invoiceTableTop + (i + 1) * 30;
      this.generateTableRow(
        doc,
        position,
        item.productName.substring(0, 30), // Truncate long names
        item.sku,
        `Rs. ${item.price}`,
        item.quantity,
        `Rs. ${item.price * item.quantity}`,
      );

      this.generateHr(doc, position + 20);
    }

    const subtotalPosition = invoiceTableTop + (i + 1) * 30;
    this.generateTableRow(
      doc,
      subtotalPosition,
      '',
      '',
      'Subtotal',
      '',
      `Rs. ${order.totalAmount}`,
    );
  }

  private generateFooter(doc: any) {
    doc
      .fontSize(10)
      .text(
        'Payment is due within 15 days. Thank you for your business.',
        50,
        780,
        { align: 'center', width: 500 },
      );
  }

  private generateTableRow(
    doc: any,
    y: number,
    item: string,
    sku: string,
    unitCost: string,
    quantity: string | number,
    lineTotal: string,
  ) {
    doc
      .fontSize(10)
      .text(item, 50, y)
      .text(sku, 280, y)
      .text(unitCost, 370, y, { width: 90, align: 'right' })
      .text(quantity.toString(), 370, y, { width: 90, align: 'right' })
      .text(lineTotal, 0, y, { align: 'right' });
  }

  private generateHr(doc: any, y: number) {
    doc
      .strokeColor('#aaaaaa')
      .lineWidth(1)
      .moveTo(50, y)
      .lineTo(550, y)
      .stroke();
  }
}
