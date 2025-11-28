import {IsNotEmpty, IsString, IsIn} from 'class-validator';
import {ApiProperty} from '@nestjs/swagger';

export class UpdateThemeDto {
    @ApiProperty({
        description: 'Theme preference',
        example: 'light',
        enum: ['light', 'dark'],
    })
    @IsNotEmpty({message: 'Theme is required'})
    @IsString()
    @IsIn(['light', 'dark'], {message: 'Theme must be either "light" or "dark"'})
    theme: 'light' | 'dark';
}

