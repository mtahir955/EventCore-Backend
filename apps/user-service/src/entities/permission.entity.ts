import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Role } from './role.entity';
import { User } from './user.entity';

@Entity({ name: 'permissions', schema: 'user' })
export class Permission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    key: string; // e.g. 'EVENT_CREATE'

    @Column()
    description: string;

    @ManyToMany(() => Role, role => role.permissions)
    roles: Role[];

    @ManyToMany(() => User, user => user.permissions)
    users: User[];
}
