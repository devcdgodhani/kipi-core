import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsNumber, IsArray, IsOptional, Min } from 'class-validator';
import { ReturnReason } from '../schemas/return.schema';

export class CreateReturnDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsString()
  orderId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  @IsString()
  productId: string;

  @ApiProperty({ example: 'SKU-001' })
  @IsString()
  sku: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ enum: ReturnReason })
  @IsEnum(ReturnReason)
  reason: ReturnReason;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];
}
