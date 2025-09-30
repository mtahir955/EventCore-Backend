import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity({ name: 'tenants', schema: 'admin' })
export class Tenant {
  @PrimaryGeneratedColumn('uuid') // use 'uuid' instead of 'long'
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  subDomain: string; // tenant's subdomain

  @Column({ unique: true })
  dbName: string; // database name for this tenant

  @Column()
  dbUrl: string; // database connection URL (optional, can be constructed)

  @Column()
  dbUsername: string;

  @Column()
  dbPassword: string;

  @Column({ nullable: false })
  createdBy: string; // optional, store who created the tenant

  @Column({ nullable: true })
  updatedBy: string; // optional, store who last updated

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE })
  status: TenantStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
