import { Controller, Get, Post, Delete, Param, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WishlistService } from './wishlist.service';

@ApiTags('Wishlist')
@ApiBearerAuth()
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Get user wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist retrieved' })
  getWishlist(@Request() req: any) {
    return this.wishlistService.getWishlist(req.user?.sub);
  }

  @Post(':productId')
  @ApiOperation({ summary: 'Toggle product in wishlist' })
  @ApiResponse({ status: 200, description: 'Product toggled' })
  toggleProduct(@Request() req: any, @Param('productId') productId: string) {
    return this.wishlistService.toggleProduct(req.user?.sub, productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove product from wishlist' })
  @ApiResponse({ status: 200, description: 'Product removed' })
  removeProduct(@Request() req: any, @Param('productId') productId: string) {
    return this.wishlistService.removeProduct(req.user?.sub, productId);
  }
}
