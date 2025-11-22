import {Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn} from 'typeorm';

export enum TenantStatus {
    ACTIVE = 'ACTIVE', 
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED',
    TRIAL = 'TRIAL',
}

export enum SubscriptionPlan {
    FREE = 'FREE',
    BASIC = 'BASIC',
    PROFESSIONAL = 'PROFESSIONAL',
    ENTERPRISE = 'ENTERPRISE',
}

@Entity({name: 'tenants', schema: 'admin'})
export class Tenant {
    @PrimaryGeneratedColumn('uuid', {name: 'id'}) id: string;

    // Basic Information
    @Column({unique: true, name: 'name'}) name: string;

    @Column({unique: true, name: 'sub_domain'}) subDomain: string;

    @Column({unique: true, nullable: true, name: 'custom_domain'}) customDomain?: string;

    // Database Configuration
    @Column({unique: true, name: 'db_name'}) dbName: string;

    @Column({name: 'schemas'}) schemas: string;

    @Column({name: 'db_username'}) dbUsername: string;

    @Column({name: 'db_password'}) dbPassword: string;

    // Contact Information
    @Column({nullable: true, name: 'contact_email'}) contactEmail?: string;

    @Column({nullable: true, name: 'contact_phone'}) contactPhone?: string;

    @Column({type: 'text', nullable: true, name: 'address'}) address?: string;

    @Column({nullable: true, name: 'city'}) city?: string;

    @Column({nullable: true, name: 'state'}) state?: string;

    @Column({nullable: true, name: 'country'}) country?: string;

    @Column({nullable: true, name: 'postal_code'}) postalCode?: string;

    // Business Information
    @Column({nullable: true, name: 'company_name'}) companyName?: string;

    @Column({nullable: true, name: 'registration_number'}) registrationNumber?: string;

    @Column({nullable: true, name: 'tax_id'}) taxId?: string;

    @Column({nullable: true, name: 'website'}) website?: string;

    @Column({nullable: true, name: 'industry'}) industry?: string;

    // Configuration
    @Column({default: 'UTC', name: 'timezone'}) timezone: string;

    @Column({default: 'en', name: 'locale'}) locale: string;

    @Column({default: 'USD', name: 'currency'}) currency: string;

    @Column({default: 'MM/DD/YYYY', name: 'date_format'}) dateFormat: string;

    @Column({default: 'HH:mm', name: 'time_format'}) timeFormat: string;

    // Subscription & Billing
    @Column({type: 'enum', enum: SubscriptionPlan, default: SubscriptionPlan.FREE, name: 'subscription_plan'}) subscriptionPlan: SubscriptionPlan;

    @Column({nullable: true, name: 'billing_email'}) billingEmail?: string;

    @Column({type: 'date', nullable: true, name: 'subscription_start_date'}) subscriptionStartDate?: Date;

    @Column({type: 'date', nullable: true, name: 'subscription_end_date'}) subscriptionEndDate?: Date;

    @Column({type: 'date', nullable: true, name: 'trial_end_date'}) trialEndDate?: Date;

    // Limits & Quotas
    @Column({type: 'int', default: 10, name: 'max_users'}) maxUsers: number;

    @Column({type: 'int', default: 100, name: 'max_events'}) maxEvents: number;

    @Column({type: 'bigint', default: 1073741824, name: 'max_storage_bytes'}) maxStorageBytes: number; // 1GB default

    @Column({type: 'int', default: 1000, name: 'max_attendees_per_event'}) maxAttendeesPerEvent: number;

    // Branding
    @Column({nullable: true, name: 'logo_url'}) logoUrl?: string;

    @Column({nullable: true, name: 'primary_color'}) primaryColor?: string;

    @Column({nullable: true, name: 'secondary_color'}) secondaryColor?: string;

    @Column({nullable: true, name: 'favicon_url'}) faviconUrl?: string;

    // Features & Settings (JSON for flexibility)
    @Column({type: 'jsonb', nullable: true, name: 'enabled_features'}) enabledFeatures?: Record<string, boolean>;

    @Column({type: 'jsonb', nullable: true, name: 'settings'}) settings?: Record<string, any>;

    // Metadata
    @Column({type: 'text', nullable: true, name: 'notes'}) notes?: string;

    @Column({type: 'text', array: true, nullable: true, name: 'tags'}) tags?: string[];

    // Status & Audit
    @Column({type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE, name: 'status'}) status: TenantStatus;

    @Column({default: false, name: 'is_deleted'}) isDeleted: boolean;

    @Column({nullable: true, name: 'created_by'}) createdBy?: string;

    @Column({nullable: true, name: 'updated_by'}) updatedBy?: string;

    @CreateDateColumn({name: 'created_at'}) createdAt: Date;

    @UpdateDateColumn({name: 'updated_at'}) updatedAt: Date;
}
