import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable } from 'typeorm';
import { Permission } from './permission.entity';
import { User } from './user.entity';

@Entity({ name: 'roles', schema: 'user' })
export class Role {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'name', unique: true })
    name: string; // Admin, Manager, Customer, etc.

    @Column({ name: 'description', type: 'text', nullable: true })
    description: string;

    @ManyToMany(() => Permission, permission => permission.roles)
    @JoinTable({
        name: 'role_permissions',
        schema: 'user',
        joinColumn: { name: 'role_id' },
        inverseJoinColumn: { name: 'permission_id' }
    })
    permissions: Permission[];

    @ManyToMany(() => User, user => user.roles)
    users: User[];
}
