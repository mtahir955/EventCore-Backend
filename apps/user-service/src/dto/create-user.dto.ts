import {IsEmail, IsNotEmpty, IsString, IsOptional, MinLength} from 'class-validator';

export class CreateUserDto {
    @IsString() 
    @IsNotEmpty() 
    firstName: string;

    @IsString() 
    @IsOptional() 
    middleName?: string;

    @IsString() 
    @IsNotEmpty() 
    lastName: string;

    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsString()
    @IsNotEmpty()
    userName: string;

    @IsString()
    @IsNotEmpty()
    mobileNumber: string;

    @IsEmail() 
    @IsNotEmpty() 
    email: string;

    @IsString() 
    @IsNotEmpty()
    @MinLength(6)
    password: string;
}
