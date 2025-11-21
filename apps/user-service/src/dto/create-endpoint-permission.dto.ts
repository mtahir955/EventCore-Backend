import { IsNotEmpty, IsString, IsUUID, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateEndpointPermissionDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    method: string; // GET, POST, PUT, DELETE, PATCH

    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    endpoint: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    controller: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    action: string;

    @IsUUID()
    @IsNotEmpty()
    permissionId: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean = true;
}

