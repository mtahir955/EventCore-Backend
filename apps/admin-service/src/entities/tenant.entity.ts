import {Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn,} from 'typeorm';

export enum TenantStatus {
    ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE',
}

@Entity({name: 'tenants', schema: 'admin'})
export class Tenant {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column({unique: true}) name: string;

    @Column({unique: true}) subDomain: string;

    @Column({unique: true}) dbName: string;

    @Column() dbUsername: string;

    @Column() dbPassword: string;

    @Column({nullable: true}) createdBy?: string;

    @Column({nullable: true}) updatedBy?: string;

    @Column({type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE}) status: TenantStatus;

    @CreateDateColumn() createdAt: Date;

    @UpdateDateColumn() updatedAt: Date;
}
