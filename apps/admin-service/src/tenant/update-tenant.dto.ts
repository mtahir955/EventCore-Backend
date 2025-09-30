import { PartialType } from '@nestjs/mapped-types';
import { CreateTenantDto } from './create-tenant.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { TenantStatus } from './tenant';


export class UpdateTenantDto extends PartialType(CreateTenantDto) {
    @IsOptional()
    @IsEnum(TenantStatus)
    status?: TenantStatus;
}
