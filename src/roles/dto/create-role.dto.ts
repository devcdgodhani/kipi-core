import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsEnum, IsOptional, MinLength } from 'class-validator';
import { Permission } from '../schemas/role.schema';

export class CreateRoleDto {
  @ApiProperty({
    description: 'Role name',
    example: 'Inventory Manager',
  })
  @IsString()
  @MinLength(3)
  name: string;

  @ApiProperty({
    description: 'Array of permissions assigned to this role',
    enum: Permission,
    isArray: true,
    example: [Permission.INVENTORY_READ, Permission.INVENTORY_UPDATE],
  })
  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions: Permission[];

  @ApiProperty({
    description: 'Role description',
    example: 'Manages inventory and stock levels',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
