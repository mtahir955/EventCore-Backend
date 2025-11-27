import {IsNotEmpty, IsString, MinLength, Matches, Validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface} from 'class-validator';
import {ApiProperty} from '@nestjs/swagger';

@ValidatorConstraint({name: 'MatchPasswords', async: false})
export class MatchPasswordsConstraint implements ValidatorConstraintInterface {
    validate(confirmPassword: string, args: ValidationArguments) {
        const object = args.object as any;
        return confirmPassword === object.newPassword;
    }

    defaultMessage() {
        return 'New password and confirm password do not match';
    }
}

export class ChangePasswordDto {
    @ApiProperty({
        description: 'Current password for verification',
        example: 'CurrentPassword123!',
        type: String,
    })
    @IsNotEmpty({message: 'Current password is required'})
    @IsString()
    currentPassword: string;

    @ApiProperty({
        description: 'New password (minimum 8 characters, must contain uppercase, lowercase, number, and special character)',
        example: 'NewPassword123!',
        minLength: 8,
        type: String,
    })
    @IsNotEmpty({message: 'New password is required'})
    @IsString()
    @MinLength(8, {message: 'New password must be at least 8 characters long'})
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'}
    )
    newPassword: string;

    @ApiProperty({
        description: 'Confirm new password (must match new password)',
        example: 'NewPassword123!',
        type: String,
    })
    @IsNotEmpty({message: 'Confirm password is required'})
    @IsString()
    @Validate(MatchPasswordsConstraint)
    confirmPassword: string;
}

