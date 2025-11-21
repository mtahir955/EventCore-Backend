import {IsEmail, IsNotEmpty, IsOptional, IsString} from 'class-validator';

export class OAuthSignupDto {
    @IsNotEmpty() @IsString() provider: 'google' | 'apple';

    @IsNotEmpty() @IsString() oauthId: string; // Provider's user ID

    @IsNotEmpty() @IsEmail() email: string;

    @IsNotEmpty() @IsString() firstName: string;

    @IsOptional() @IsString() middleName?: string;

    @IsNotEmpty() @IsString() lastName: string;

    @IsOptional() @IsString() mobileNumber?: string;

    @IsOptional() @IsString() userName?: string; // Auto-generated if not provided

    @IsOptional() @IsString() profilePicture?: string;
}

