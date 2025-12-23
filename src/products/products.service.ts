import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { CategoriesRepository } from './categories.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { InventoryService } from '../inventory/inventory.service';
import { InventoryMovementType, InventoryMovementReason } from '../inventory/schemas/inventory-log.schema';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly categoriesRepository: CategoriesRepository,
    private readonly inventoryService: InventoryService,
  ) {}

  // Category methods
  async createCategory(createCategoryDto: CreateCategoryDto) {
    return this.categoriesRepository.create({
      ...createCategoryDto,
      isActive: true,
    } as any);
  }

  async getAllCategories() {
    return this.categoriesRepository.find({ isActive: true });
  }

  async getCategoryById(id: string) {
    return this.categoriesRepository.findOne({ _id: id });
  }

  // Product methods
  async createProduct(createProductDto: CreateProductDto) {
    return this.productsRepository.create({
      ...createProductDto,
      isActive: true,
      totalSold: 0,
      averageRating: 0,
      reviewCount: 0,
    } as any);
  }

  async getAllProducts(filters?: any) {
    const query: any = { isActive: true };
    
    if (filters?.category) {
      query.category = filters.category;
    }
    
    if (filters?.minPrice || filters?.maxPrice) {
      query['variants.price'] = {};
      if (filters.minPrice) query['variants.price'].$gte = Number(filters.minPrice);
      if (filters.maxPrice) query['variants.price'].$lte = Number(filters.maxPrice);
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { brand: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return this.productsRepository.find(query);
  }

  async getProductById(id: string) {
    const product = await this.productsRepository.findOne({ _id: id });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async getSimilarProducts(id: string) {
    const product = await this.getProductById(id);
    return this.productsRepository.find({
      category: product.category,
      _id: { $ne: id },
      isActive: true,
    });
  }

  async updateProduct(id: string, updateData: any) {
    await this.getProductById(id);
    return this.productsRepository.findOneAndUpdate({ _id: id }, updateData);
  }

  async deleteProduct(id: string) {
    await this.getProductById(id);
    return this.productsRepository.findOneAndUpdate(
      { _id: id },
      { isActive: false },
    );
  }

  async updateStock(productId: string, sku: string, quantity: number) {
    const product = await this.getProductById(productId);
    const variantIndex = product.variants.findIndex(v => v.sku === sku);
    
    if (variantIndex === -1) {
      throw new NotFoundException('Variant not found');
    }

    product.variants[variantIndex].stock = quantity;
    return this.productsRepository.findOneAndUpdate(
      { _id: productId },
      { variants: product.variants },
    );
  }

  async adjustStock(
    productId: string, 
    sku: string, 
    quantityChange: number, 
    reason: InventoryMovementReason,
    referenceId?: string,
    performedBy?: string
  ) {
    const product = await this.getProductById(productId);
    const variantIndex = product.variants.findIndex(v => v.sku === sku);
    
    if (variantIndex === -1) {
      throw new NotFoundException('Variant not found');
    }

    const currentStock = product.variants[variantIndex].stock;
    
    // Check for sufficient stock if decrementing
    if (quantityChange < 0 && currentStock + quantityChange < 0) {
      throw new BadRequestException(`Insufficient stock for SKU: ${sku}`);
    }

    product.variants[variantIndex].stock += quantityChange;

    await this.productsRepository.findOneAndUpdate(
      { _id: productId },
      { variants: product.variants },
    );

    await this.inventoryService.logMovement(
      productId,
      sku,
      Math.abs(quantityChange),
      quantityChange > 0 ? InventoryMovementType.IN : InventoryMovementType.OUT,
      reason,
      referenceId,
      performedBy,
    );

    return product;
  }
}
