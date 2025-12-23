import { Injectable, NotFoundException } from '@nestjs/common';
import { SuppliersRepository } from './suppliers.repository';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly suppliersRepository: SuppliersRepository) {}

  async create(createSupplierDto: CreateSupplierDto) {
    return this.suppliersRepository.create({
      ...createSupplierDto,
      isActive: true,
    } as any);
  }

  async findAll() {
    return this.suppliersRepository.find({});
  }

  async findOne(id: string) {
    const supplier = await this.suppliersRepository.findOne({ _id: id });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }
    return supplier;
  }

  async update(id: string, updateSupplierDto: UpdateSupplierDto) {
    await this.findOne(id);
    return this.suppliersRepository.findOneAndUpdate(
      { _id: id },
      updateSupplierDto,
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.suppliersRepository.findOneAndUpdate(
      { _id: id },
      { isActive: false },
    );
  }
}
