import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from './role.entity';
import { Permission } from './permission.entity';

@Entity({ name: 'users', schema: 'user' }) // use the master DB schema for users
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'first_name' })
    firstName: string;

    @Column({ name: 'middle_name', nullable: true })
    middleName?: string;

    @Column({ name: 'last_name' })
    lastName: string;

    @Column({ name: 'full_name', nullable: false })
    fullName: string;

    @Column({ name: 'password' })
    password: string;

    @Column({ name: 'mobile_number', unique: true, nullable: false })
    mobileNumber: string;

    @Column({ name: 'user_name', unique: true, nullable: false })
    userName: string;

    @Column({ name: 'email', unique: true, nullable: false })
    email: string;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @Column({ name: 'is_deleted', default: false })
    isDeleted: boolean;

    @Column({ name: 'is_first_login', default: true })
    isFirstLogin: boolean; // Flag to track if user needs to change password

    @Column({ name: 'password_changed_at', type: 'timestamp', nullable: true })
    passwordChangedAt?: Date; // Track when password was last changed

    @Column({ name: 'oauth_provider', nullable: true })
    oauthProvider?: string; // 'google', 'apple', or null for email

    @Column({ name: 'oauth_id', nullable: true })
    oauthId?: string; // OAuth provider user ID

    @Column({ name: 'theme', default: 'light' })
    theme: string; // User theme preference: 'light' or 'dark', default is 'light'

    // --- Relations ---
    @ManyToMany(() => Role, (role) => role.users)
    @JoinTable({
        name: 'user_roles',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'role_id' },
    })
    roles: Role[];

    @ManyToMany(() => Permission, (permission) => permission.users)
    @JoinTable({
        name: 'user_permissions',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'permission_id' },
    })
    permissions: Permission[];
}
