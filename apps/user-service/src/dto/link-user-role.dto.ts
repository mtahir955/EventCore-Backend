import { IsNotEmpty, IsUUID } from 'class-validator';

export class LinkUserRoleDto {
    @IsUUID()
    @IsNotEmpty()
    userId: string;

    @IsUUID()
    @IsNotEmpty()
    roleId: string;
}

