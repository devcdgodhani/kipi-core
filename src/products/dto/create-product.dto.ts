import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsOptional, IsBoolean, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class SpecificationDto {
  @ApiProperty({ example: 'Material' })
  @IsString()
  key: string;

  @ApiProperty({ example: 'Cotton' })
  @IsString()
  value: string;
}

export class ProductVariantDto {
  @ApiProperty({ example: 'SKU-RED-M-001' })
  @IsString()
  sku: string;

  @ApiProperty({ example: { Color: 'Red', Size: 'M' } })
  attributes: Record<string, string>;

  @ApiProperty({ example: 499 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 999 })
  @IsNumber()
  @Min(0)
  mrp: number;

  @ApiProperty({ example: 100, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];
}

export class CreateProductDto {
  @ApiProperty({ example: 'Cotton T-Shirt' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Comfortable cotton t-shirt for daily wear' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'BrandX', required: false })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsString()
  category: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', required: false })
  @IsOptional()
  @IsString()
  supplier?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isCodAvailable?: boolean;

  @ApiProperty({ type: [SpecificationDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecificationDto)
  specifications?: SpecificationDto[];

  @ApiProperty({ type: [ProductVariantDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants: ProductVariantDto[];
}
