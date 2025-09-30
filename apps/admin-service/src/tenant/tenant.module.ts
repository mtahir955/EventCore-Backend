import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantService } from './tenant.service';
import { TenantController } from './tenant-controller';
import { Tenant } from './tenant';


@Module({
  imports: [TypeOrmModule.forFeature([Tenant])], // tells TypeORM about Tenant entity
  controllers: [TenantController],              // API routes
  providers: [TenantService],                   // business logic
})
export class TenantModule {}
