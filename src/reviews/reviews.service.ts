import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { ReviewsRepository } from './reviews.repository';
import { ProductsRepository } from '../products/products.repository';
import { OrdersRepository } from '../orders/orders.repository';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly reviewsRepository: ReviewsRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly ordersRepository: OrdersRepository,
  ) {}

  async createReview(userId: string, createReviewDto: CreateReviewDto) {
    // Check if user already reviewed this product
    const existing = await this.reviewsRepository.findOne({
      user: userId,
      product: createReviewDto.productId,
    }).catch(() => null);

    if (existing) {
      throw new ConflictException('You have already reviewed this product');
    }

    // Check if user purchased this product
    const orders = await this.ordersRepository.find({ customer: userId });
    const hasPurchased = orders.some(order =>
      order.items.some(item => item.product.toString() === createReviewDto.productId)
    );

    const review = await this.reviewsRepository.create({
      user: userId,
      product: createReviewDto.productId,
      rating: createReviewDto.rating,
      comment: createReviewDto.comment,
      images: createReviewDto.images || [],
      isVisible: true,
      isVerifiedPurchase: hasPurchased,
    } as any);

    // Update product rating
    await this.updateProductRating(createReviewDto.productId);

    return review;
  }

  async getProductReviews(productId: string) {
    return this.reviewsRepository.find({
      product: productId,
      isVisible: true,
    });
  }

  async getAllReviews() {
    return this.reviewsRepository.find({});
  }

  async moderateReview(reviewId: string, isVisible: boolean) {
    return this.reviewsRepository.findOneAndUpdate(
      { _id: reviewId },
      { isVisible },
    );
  }

  async deleteReview(reviewId: string) {
    const review = await this.reviewsRepository.findOne({ _id: reviewId });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.reviewsRepository.findOneAndUpdate(
      { _id: reviewId },
      { isVisible: false },
    );

    await this.updateProductRating(review.product.toString());
    return { message: 'Review deleted successfully' };
  }

  private async updateProductRating(productId: string) {
    const reviews = await this.reviewsRepository.find({
      product: productId,
      isVisible: true,
    });

    if (reviews.length === 0) {
      await this.productsRepository.findOneAndUpdate(
        { _id: productId },
        { averageRating: 0, reviewCount: 0 },
      );
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    await this.productsRepository.findOneAndUpdate(
      { _id: productId },
      { averageRating, reviewCount: reviews.length },
    );
  }
}
