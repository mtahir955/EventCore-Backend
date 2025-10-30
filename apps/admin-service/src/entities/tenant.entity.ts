import {Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn} from 'typeorm';

export enum TenantStatus {
    ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE',
}

@Entity({name: 'tenants', schema: 'admin'})
export class Tenant {
    @PrimaryGeneratedColumn('uuid', {name: 'id'}) id: string;

    @Column({unique: true, name: 'name'}) name: string;

    @Column({unique: true, name: 'sub_domain'}) subDomain: string;

    @Column({unique: true, name: 'db_name'}) dbName: string;

    @Column({name: 'schemas'}) schemas: string;

    @Column({name: 'db_username'}) dbUsername: string;

    @Column({name: 'db_password'}) dbPassword: string;

    @Column({nullable: true, name: 'created_by'}) createdBy?: string;

    @Column({nullable: true, name: 'updated_by'}) updatedBy?: string;

    @Column({type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE, name: 'status'}) status: TenantStatus;

    @CreateDateColumn({name: 'created_at'}) createdAt: Date;

    @UpdateDateColumn({name: 'updated_at'}) updatedAt: Date;
}
