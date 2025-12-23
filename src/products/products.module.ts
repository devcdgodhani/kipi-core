import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController, CategoriesController, AdminProductsController } from './products.controller';
import { Product, ProductSchema } from './schemas/product.schema';
import { Category, CategorySchema } from './schemas/category.schema';
import { ProductsRepository } from './products.repository';
import { CategoriesRepository } from './categories.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [ProductsController, CategoriesController, AdminProductsController],
  providers: [ProductsService, ProductsRepository, CategoriesRepository],
  exports: [ProductsService, ProductsRepository, CategoriesRepository],
})
export class ProductsModule {}
