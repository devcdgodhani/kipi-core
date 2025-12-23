import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RolesService } from './roles/roles.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const rolesService = app.get(RolesService);
  
  console.log('🌱 Seeding default roles...');
  await rolesService.seedDefaultRoles();
  console.log('✅ Default roles seeded successfully!');
  
  await app.close();
}

bootstrap();
