import {IsEmail, IsNotEmpty, IsOptional, IsString, MinLength} from 'class-validator';

export class SignupDto {
    @IsNotEmpty() @IsEmail() email: string;

    @IsNotEmpty() @IsString() @MinLength(6) password: string;

    @IsNotEmpty() @IsString() firstName: string;

    @IsOptional() @IsString() middleName?: string;

    @IsNotEmpty() @IsString() lastName: string;

    @IsNotEmpty() @IsString() mobileNumber: string;

    @IsNotEmpty() @IsString() userName: string;
}

