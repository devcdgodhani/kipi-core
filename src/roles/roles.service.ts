import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { RolesRepository } from './roles.repository';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Permission } from './schemas/role.schema';

@Injectable()
export class RolesService {
  constructor(private readonly rolesRepository: RolesRepository) {}

  async create(createRoleDto: CreateRoleDto) {
    // Check if role with same name already exists
    const existing = await this.rolesRepository.findOne({ name: createRoleDto.name });
    if (existing) {
      throw new ConflictException('Role with this name already exists');
    }

    return this.rolesRepository.create({
      ...createRoleDto,
      isActive: true,
    } as any);
  }

  async findAll() {
    return this.rolesRepository.find({});
  }

  async findOne(id: string) {
    const role = await this.rolesRepository.findOne({ _id: id });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);
    
    // If name is being updated, check for conflicts
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existing = await this.rolesRepository.findOne({ name: updateRoleDto.name });
      if (existing) {
        throw new ConflictException('Role with this name already exists');
      }
    }

    return this.rolesRepository.findOneAndUpdate(
      { _id: id },
      updateRoleDto,
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.rolesRepository.findOneAndDelete({ _id: id });
  }

  async seedDefaultRoles() {
    try {
      const superAdminRoles = await this.rolesRepository.find({ name: 'SuperAdmin' });
      if (superAdminRoles.length === 0) {
        await this.rolesRepository.create({
          name: 'SuperAdmin',
          description: 'Full system access',
          permissions: Object.values(Permission),
          isActive: true,
        } as any);
        console.log('✅ SuperAdmin role created');
      }

      const customerRoles = await this.rolesRepository.find({ name: 'Customer' });
      if (customerRoles.length === 0) {
        await this.rolesRepository.create({
          name: 'Customer',
          description: 'Regular customer',
          permissions: [Permission.ORDER_CREATE, Permission.ORDER_READ],
          isActive: true,
        } as any);
        console.log('✅ Customer role created');
      }

      const resellerRoles = await this.rolesRepository.find({ name: 'Reseller' });
      if (resellerRoles.length === 0) {
        await this.rolesRepository.create({
          name: 'Reseller',
          description: 'Reseller with margin capabilities',
          permissions: [
            Permission.ORDER_CREATE,
            Permission.ORDER_READ,
            Permission.PRODUCT_READ,
          ],
          isActive: true,
        } as any);
        console.log('✅ Reseller role created');
      }
    } catch (error) {
      console.error('Error seeding roles:', error.message);
    }
  }
}
