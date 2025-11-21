import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Permission } from './permission.entity';

@Entity({ name: 'endpoint_permissions', schema: 'user' })
export class EndpointPermission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'method', length: 10 })
    method: string; // GET, POST, PUT, DELETE, PATCH

    @Column({ name: 'endpoint', length: 500 })
    endpoint: string; // e.g., '/users', '/users/:id', '/roles/:id/permissions/:permissionId'

    @Column({ name: 'controller', length: 255 })
    controller: string; // e.g., 'UserController', 'RoleController'

    @Column({ name: 'action', length: 255 })
    action: string; // e.g., 'create', 'findAll', 'update'

    @Column({ name: 'permission_id' })
    permissionId: string;

    @ManyToOne(() => Permission, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'permission_id' })
    permission: Permission;

    @Column({ name: 'description', type: 'text', nullable: true })
    description: string;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}

