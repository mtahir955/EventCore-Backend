import { IsNotEmpty, IsUUID } from 'class-validator';

export class LinkUserPermissionDto {
    @IsUUID()
    @IsNotEmpty()
    userId: string;

    @IsUUID()
    @IsNotEmpty()
    permissionId: string;
}

