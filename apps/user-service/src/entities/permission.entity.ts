import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Role } from './role.entity';
import { User } from './user.entity';

@Entity({ name: 'permissions', schema: 'user' })
export class Permission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'name', unique: true })
    name: string; // e.g. 'CREATE', 'READ', 'ALL'

    @Column({ name: 'description', type: 'text', nullable: true })
    description: string;

    @ManyToMany(() => Role, role => role.permissions)
    roles: Role[];

    @ManyToMany(() => User, user => user.permissions)
    users: User[];
}
