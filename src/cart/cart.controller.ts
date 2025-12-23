import { Controller, Get, Post, Body, Patch, Delete, Param, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@ApiTags('Cart')
@ApiBearerAuth()
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get user cart' })
  @ApiResponse({ status: 200, description: 'Cart details' })
  getCart(@Request() req: any) {
    return this.cartService.getCart(req.user?.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiResponse({ status: 200, description: 'Item added to cart' })
  addToCart(@Request() req: any, @Body() addToCartDto: AddToCartDto) {
    return this.cartService.addToCart(req.user?.sub, addToCartDto);
  }

  @Patch(':productId/:sku')
  @ApiOperation({ summary: 'Update item quantity' })
  @ApiResponse({ status: 200, description: 'Quantity updated' })
  updateQuantity(
    @Request() req: any,
    @Param('productId') productId: string,
    @Param('sku') sku: string,
    @Body() body: { quantity: number },
  ) {
    return this.cartService.updateQuantity(req.user?.sub, productId, sku, body.quantity);
  }

  @Delete(':productId/:sku')
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiResponse({ status: 200, description: 'Item removed' })
  removeFromCart(
    @Request() req: any,
    @Param('productId') productId: string,
    @Param('sku') sku: string,
  ) {
    return this.cartService.removeFromCart(req.user?.sub, productId, sku);
  }

  @Delete()
  @ApiOperation({ summary: 'Clear cart' })
  @ApiResponse({ status: 200, description: 'Cart cleared' })
  clearCart(@Request() req: any) {
    return this.cartService.clearCart(req.user?.sub);
  }
}
