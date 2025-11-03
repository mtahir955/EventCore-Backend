import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm';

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
}
