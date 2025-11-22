import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsEmail,
    MinLength,
    IsUrl,
    IsEnum,
    IsInt,
    Min,
    IsArray,
    IsObject,
    ValidateNested,
    IsDateString,
    Matches,
} from 'class-validator';
import {Type} from 'class-transformer';
import {SubscriptionPlan} from '../entities/tenant.entity';

export class PrivacyPolicyDto {
    @IsNotEmpty() @IsString() title: string;
    @IsNotEmpty() @IsString() description: string;
}

export class FaqDto {
    @IsNotEmpty() @IsString() question: string;
    @IsNotEmpty() @IsString() answer: string;
}

export class CreateTenantDto {
    // === Basic Information (Required) ===
    @IsNotEmpty() @IsString() name: string;

    @IsNotEmpty() @IsEmail() email: string; // Contact email (required)

    @IsOptional() @IsString() dbName?: string; // If not provided, will use {name}_database

    @IsNotEmpty() 
    @IsString() 
    @Matches(/^[a-z0-9-]+$/, {message: 'Subdomain can only contain lowercase letters, numbers, and hyphens'})
    subDomain: string;

    @IsOptional() @IsString() customDomain?: string;

    @IsOptional() @IsString() logoUrl?: string; // Logo URL (if not uploading file) - Logo (152 x 48px)

    @IsOptional() @IsString() bannerUrl?: string; // Banner URL (if not uploading file) - Banner (1425 x 500px)

    // === Database Configuration ===
    @IsOptional() @IsString() dbUsername?: string; // If not provided, uses master DB username

    @IsOptional() @IsString() dbPassword?: string; // If not provided, uses master DB password

    @IsOptional() @IsString() dbSmtp?: string; // Database SMTP (optional)

    // === Account Settings ===
    @IsOptional() @IsEnum(['ACTIVE', 'INACTIVE']) status?: 'ACTIVE' | 'INACTIVE';

    @IsOptional() @IsEnum(['light', 'dark']) theme?: 'light' | 'dark'; // Default: light

    // === Contact Information (Optional) ===
    @IsOptional() @IsEmail() contactEmail?: string;

    @IsOptional() @IsString() contactPhone?: string;

    @IsOptional() @IsString() phoneCountryCode?: string; // Country code for phone (e.g., +1)

    @IsOptional() @IsString() address?: string;

    @IsOptional() @IsString() city?: string;

    @IsOptional() @IsString() state?: string;

    @IsOptional() @IsString() country?: string;

    @IsOptional() @IsString() postalCode?: string; // Pincode

    @IsOptional() @IsString() nationalIdNumber?: string; // National ID Number (optional)

    // === Business Information (Optional) ===
    @IsOptional() @IsString() companyName?: string;

    @IsOptional() @IsString() registrationNumber?: string;

    @IsOptional() @IsString() taxId?: string;

    @IsOptional() @IsUrl() website?: string;

    @IsOptional() @IsString() industry?: string;

    // === Configuration (Optional with defaults) ===
    @IsOptional() @IsString() timezone?: string; // Default: UTC

    @IsOptional() @IsString() locale?: string; // Default: en

    @IsOptional() @IsString() currency?: string; // Default: USD

    @IsOptional() @IsString() dateFormat?: string; // Default: MM/DD/YYYY

    @IsOptional() @IsString() timeFormat?: string; // Default: HH:mm

    // === Subscription & Billing (Optional) ===
    @IsOptional() @IsEnum(SubscriptionPlan) subscriptionPlan?: SubscriptionPlan; // Default: FREE

    @IsOptional() @IsEmail() billingEmail?: string;

    @IsOptional() @IsDateString() subscriptionStartDate?: string;

    @IsOptional() @IsDateString() subscriptionEndDate?: string;

    @IsOptional() @IsDateString() trialEndDate?: string;

    // === Limits & Quotas (Optional with defaults) ===
    @IsOptional() @IsInt() @Min(1) maxUsers?: number; // Default: 10

    @IsOptional() @IsInt() @Min(1) maxEvents?: number; // Default: 100

    @IsOptional() @IsInt() @Min(0) maxStorageBytes?: number; // Default: 1GB

    @IsOptional() @IsInt() @Min(1) maxAttendeesPerEvent?: number; // Default: 1000

    // === Branding (Optional) ===
    @IsOptional() @IsString() @Matches(/^#[0-9A-Fa-f]{6}$/, {message: 'Primary color must be a valid hex color (e.g., #FF5733)'})
    primaryColor?: string;

    @IsOptional() @IsString() @Matches(/^#[0-9A-Fa-f]{6}$/, {message: 'Secondary color must be a valid hex color (e.g., #33FF57)'})
    secondaryColor?: string;

    @IsOptional() @IsString() faviconUrl?: string; // Favicon URL (if not uploading file)

    // === Content Pages ===
    @IsOptional() @IsObject() aboutPage?: {
        title?: string;
        subtitle?: string;
        mainHeadline?: string;
        description?: string;
    };

    @IsOptional() @IsArray() @ValidateNested({each: true})
    @Type(() => PrivacyPolicyDto)
    privacyPolicies?: PrivacyPolicyDto[];

    @IsOptional() @IsArray() @ValidateNested({each: true})
    @Type(() => FaqDto)
    faqs?: FaqDto[];

    @IsOptional() @IsString() termsAndConditions?: string;

    // === Social Media Links ===
    @IsOptional() @IsUrl() socialFacebook?: string;

    @IsOptional() @IsUrl() socialTwitter?: string;

    @IsOptional() @IsUrl() socialInstagram?: string;

    @IsOptional() @IsUrl() socialYoutube?: string;

    // === Features & Settings (Optional) ===
    @IsOptional() @IsObject() enabledFeatures?: Record<string, boolean>;

    @IsOptional() @IsObject() settings?: Record<string, any>;

    // === Metadata (Optional) ===
    @IsOptional() @IsString() notes?: string;

    @IsOptional() @IsArray() @IsString({each: true}) tags?: string[];

    // === Admin User Information (Required) ===
    @IsNotEmpty() @IsEmail() adminEmail: string;

    @IsNotEmpty() @IsString() @MinLength(6) adminPassword: string;

    @IsNotEmpty() @IsString() adminFirstName: string;

    @IsOptional() @IsString() adminMiddleName?: string;

    @IsNotEmpty() @IsString() adminLastName: string;

    @IsNotEmpty() @IsString() adminMobileNumber: string;

    @IsNotEmpty() @IsString() adminUserName: string;
}
