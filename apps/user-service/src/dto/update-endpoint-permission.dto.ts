import { PartialType } from '@nestjs/mapped-types';
import { CreateEndpointPermissionDto } from './create-endpoint-permission.dto';
import { IsOptional, IsString, IsUUID, IsBoolean, MaxLength } from 'class-validator';

export class UpdateEndpointPermissionDto extends PartialType(CreateEndpointPermissionDto) {
    @IsString()
    @IsOptional()
    @MaxLength(10)
    method?: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    endpoint?: string;

    @IsString()
    @IsOptional()
    @MaxLength(255)
    controller?: string;

    @IsString()
    @IsOptional()
    @MaxLength(255)
    action?: string;

    @IsUUID()
    @IsOptional()
    permissionId?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

