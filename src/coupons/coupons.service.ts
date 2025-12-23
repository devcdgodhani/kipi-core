import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CouponsRepository } from './coupons.repository';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { CouponType } from './schemas/coupon.schema';

@Injectable()
export class CouponsService {
  constructor(private readonly couponsRepository: CouponsRepository) {}

  async create(createCouponDto: CreateCouponDto) {
    return this.couponsRepository.create({
      ...createCouponDto,
      usedCount: 0,
      isActive: true,
    } as any);
  }

  async findAll() {
    return this.couponsRepository.find({ isActive: true });
  }

  async findOne(id: string) {
    const coupon = await this.couponsRepository.findOne({ _id: id });
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }

  async update(id: string, updateCouponDto: UpdateCouponDto) {
    await this.findOne(id);
    return this.couponsRepository.findOneAndUpdate({ _id: id }, updateCouponDto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.couponsRepository.findOneAndUpdate({ _id: id }, { isActive: false });
  }

  async validateCoupon(code: string, orderAmount: number) {
    const coupon = await this.couponsRepository.findOne({ 
      code: code.toUpperCase(),
      isActive: true,
    }).catch(() => null);

    if (!coupon) {
      throw new BadRequestException('Invalid coupon code');
    }

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      throw new BadRequestException('Coupon has expired or not yet valid');
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    if (orderAmount < coupon.minOrderValue) {
      throw new BadRequestException(`Minimum order value of ₹${coupon.minOrderValue} required`);
    }

    let discount = 0;
    if (coupon.type === CouponType.PERCENTAGE) {
      discount = (orderAmount * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.value;
    }

    return {
      valid: true,
      discount: Math.min(discount, orderAmount),
      couponId: coupon._id,
    };
  }

  async incrementUsage(couponId: string) {
    const coupon = await this.findOne(couponId);
    return this.couponsRepository.findOneAndUpdate(
      { _id: couponId },
      { usedCount: coupon.usedCount + 1 },
    );
  }
}
