import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsEmail, IsOptional } from 'class-validator';
import { SupplierType } from '../schemas/supplier.schema';

export class CreateSupplierDto {
  @ApiProperty({ example: 'ABC Manufacturers' })
  @IsString()
  name: string;

  @ApiProperty({ enum: SupplierType, example: SupplierType.MANUFACTURER })
  @IsEnum(SupplierType)
  type: SupplierType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pincode?: string;
}
