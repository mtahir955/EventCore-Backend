import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    firstN

    @IsString()
    @IsNotEmpty()
    middleName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsNotEmpty()
    userName: string;

    @IsNotEmpty()
    mobileNumber: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    password?: string;
}
