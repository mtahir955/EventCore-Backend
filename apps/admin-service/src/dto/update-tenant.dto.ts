import {PartialType} from '@nestjs/mapped-types';
import {IsEnum, IsOptional} from 'class-validator';
import {CreateTenantDto} from './create-tenant.dto';

export class UpdateTenantDto extends PartialType(CreateTenantDto) {
    // Status can be ACTIVE or INACTIVE (same as CreateTenantDto)
    // SUSPENDED and TRIAL are managed via separate endpoints (suspend/activate)
    @IsOptional() @IsEnum(['ACTIVE', 'INACTIVE']) status?: 'ACTIVE' | 'INACTIVE';
}

