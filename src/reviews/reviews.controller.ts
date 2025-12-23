import { Controller, Get, Post, Body, Patch, Delete, Param, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';

@ApiTags('Reviews')
@ApiBearerAuth()
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a product review' })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  @ApiResponse({ status: 409, description: 'Already reviewed' })
  createReview(@Request() req: any, @Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.createReview(req.user?.sub, createReviewDto);
  }

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get product reviews' })
  @ApiResponse({ status: 200, description: 'List of reviews' })
  getProductReviews(@Param('productId') productId: string) {
    return this.reviewsService.getProductReviews(productId);
  }
}

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin/reviews')
export class AdminReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all reviews' })
  @ApiResponse({ status: 200, description: 'List of all reviews' })
  getAllReviews() {
    return this.reviewsService.getAllReviews();
  }

  @Patch(':id/moderate')
  @ApiOperation({ summary: 'Moderate review visibility' })
  @ApiResponse({ status: 200, description: 'Review moderated' })
  moderateReview(@Param('id') id: string, @Body() body: { isVisible: boolean }) {
    return this.reviewsService.moderateReview(id, body.isVisible);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete review' })
  @ApiResponse({ status: 200, description: 'Review deleted' })
  deleteReview(@Param('id') id: string) {
    return this.reviewsService.deleteReview(id);
  }
}
