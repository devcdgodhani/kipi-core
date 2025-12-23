import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductsRepository } from '../products/products.repository';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async getCart(userId: string) {
    let cart = await this.cartRepository.findOne({ user: userId }).catch(() => null);
    
    if (!cart) {
      cart = await this.cartRepository.create({
        user: userId,
        items: [],
        totalAmount: 0,
        discount: 0,
      } as any);
    }

    return cart;
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const product = await this.productsRepository.findOne({ _id: addToCartDto.productId });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const variant = product.variants.find(v => v.sku === addToCartDto.sku);
    if (!variant) {
      throw new NotFoundException('Product variant not found');
    }

    if (variant.stock < addToCartDto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    const cart = await this.getCart(userId);
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === addToCartDto.productId && item.sku === addToCartDto.sku
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += addToCartDto.quantity;
    } else {
      cart.items.push({
        product: addToCartDto.productId as any,
        sku: addToCartDto.sku,
        quantity: addToCartDto.quantity,
        price: variant.price,
      });
    }

    cart.totalAmount = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return this.cartRepository.findOneAndUpdate(
      { _id: cart._id },
      { items: cart.items, totalAmount: cart.totalAmount },
    );
  }

  async updateQuantity(userId: string, productId: string, sku: string, quantity: number) {
    const cart = await this.getCart(userId);
    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId && item.sku === sku
    );

    if (itemIndex === -1) {
      throw new NotFoundException('Item not found in cart');
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    cart.totalAmount = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return this.cartRepository.findOneAndUpdate(
      { _id: cart._id },
      { items: cart.items, totalAmount: cart.totalAmount },
    );
  }

  async removeFromCart(userId: string, productId: string, sku: string) {
    return this.updateQuantity(userId, productId, sku, 0);
  }

  async clearCart(userId: string) {
    const cart = await this.getCart(userId);
    return this.cartRepository.findOneAndUpdate(
      { _id: cart._id },
      { items: [], totalAmount: 0, discount: 0, couponCode: undefined },
    );
  }
}
