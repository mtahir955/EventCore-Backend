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

export class CreateTenantDto {
    // === Basic Information (Required) ===
    @IsNotEmpty() @IsString() name: string;

    @IsOptional() @IsString() dbName?: string;

    @IsNotEmpty() 
    @IsString() 
    @Matches(/^[a-z0-9-]+$/, {message: 'Subdomain can only contain lowercase letters, numbers, and hyphens'})
    subDomain: string;

    @IsOptional() @IsString() customDomain?: string;

    // === Contact Information (Optional) ===
    @IsOptional() @IsEmail() contactEmail?: string;

    @IsOptional() @IsString() contactPhone?: string;

    @IsOptional() @IsString() address?: string;

    @IsOptional() @IsString() city?: string;

    @IsOptional() @IsString() state?: string;

    @IsOptional() @IsString() country?: string;

    @IsOptional() @IsString() postalCode?: string;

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
    @IsOptional() @IsUrl() logoUrl?: string;

    @IsOptional() @IsString() @Matches(/^#[0-9A-Fa-f]{6}$/, {message: 'Primary color must be a valid hex color (e.g., #FF5733)'})
    primaryColor?: string;

    @IsOptional() @IsString() @Matches(/^#[0-9A-Fa-f]{6}$/, {message: 'Secondary color must be a valid hex color (e.g., #33FF57)'})
    secondaryColor?: string;

    @IsOptional() @IsUrl() faviconUrl?: string;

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
