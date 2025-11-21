import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'auth_tokens', schema: 'auth' })
export class AuthToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column( {name: 'user_id'})
  userId: string;  // references user in User service

  @Column()
  token: string;   // JWT or refresh token

  @Column({name: 'is_active', default: true })
  isActive: boolean;

  @Column({name: 'is_expired', default: false })
  isExpired: boolean;

  @Column({name: 'is_revoked', default: false })
  isRevoked: boolean;

  @Column({ name: 'expires_at',type: 'timestamp', nullable: true })
  expiresAt: Date;

  @Column({ name:'revoked_at',type: 'timestamp', nullable: true })
  revokedAt: Date;

  @CreateDateColumn( {name: 'created_at'})
  createdAt: Date;

  @UpdateDateColumn( {name: 'updated_at'})
  updatedAt: Date;
}
