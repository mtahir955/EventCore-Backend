import {Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn} from 'typeorm';
import {Role} from "./role.entity";
import {Permission} from "./permission.entity";

@Entity({ name: 'users', schema: 'user' }) // use the master DB schema for users
export class User {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column() firstName: string;

    @Column() middleName: string;

    @Column() lastName: string;

    @Column({nullable: false}) fullName: string;

    @Column() password: string;

    @Column({unique: true, nullable: false}) mobileNumber: string;

    @Column({unique: true, nullable: false}) userName: string;

    @Column({unique: true, nullable: false}) email: string;

    @Column({default: true}) isActive: boolean;

    @Column({default: false}) isDeleted: boolean;

    // --- Relations ---
    @ManyToMany(() => Role, role => role.users)
    @JoinTable({
        name: 'user_roles',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'role_id' }
    })
    roles: Role[];

    @ManyToMany(() => Permission, permission => permission.users)
    @JoinTable({
        name: 'user_permissions',
        schema: 'user',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'permission_id' }
    })
    permissions: Permission[];
}
