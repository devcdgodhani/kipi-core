import { Injectable } from '@nestjs/common';
import { WishlistRepository } from './wishlist.repository';

@Injectable()
export class WishlistService {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async getWishlist(userId: string) {
    let wishlist = await this.wishlistRepository.findOne({ user: userId }).catch(() => null);
    
    if (!wishlist) {
      wishlist = await this.wishlistRepository.create({
        user: userId,
        products: [],
      } as any);
    }

    return wishlist;
  }

  async toggleProduct(userId: string, productId: string) {
    const wishlist = await this.getWishlist(userId);
    const productIndex = wishlist.products.findIndex(
      p => p.toString() === productId
    );

    if (productIndex > -1) {
      wishlist.products.splice(productIndex, 1);
    } else {
      wishlist.products.push(productId as any);
    }

    return this.wishlistRepository.findOneAndUpdate(
      { _id: wishlist._id },
      { products: wishlist.products },
    );
  }

  async removeProduct(userId: string, productId: string) {
    const wishlist = await this.getWishlist(userId);
    wishlist.products = wishlist.products.filter(
      p => p.toString() !== productId
    );

    return this.wishlistRepository.findOneAndUpdate(
      { _id: wishlist._id },
      { products: wishlist.products },
    );
  }
}
