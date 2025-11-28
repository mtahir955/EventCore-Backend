import {Inject, Injectable, NotFoundException, HttpException, HttpStatus} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {User} from '../entities/user.entity';
import {Role} from '../entities/role.entity';
import {Permission} from '../entities/permission.entity';
import {CreateUserDto} from '../dto/create-user.dto';
import {UpdateUserDto} from '../dto/update-user.dto';
import {UpdateThemeDto} from '../dto/update-theme.dto';
import {ConfigService} from "@nestjs/config";
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
    constructor(@Inject('TENANT_CONNECTION_FACTORY') private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>, private readonly configService: ConfigService,) {
    }

    // Get all users for a tenant
    async findAll(tenantId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            const users = await repo.find({
                where: { isDeleted: false },
                relations: ['roles', 'permissions'],
            });

            // 🔹 Mask password for all users
            return users.map(u => ({
                ...u, password: '****',
            }));
        } catch (error) {
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to retrieve users: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    // Get a single user by ID
    async findOne(tenantId: string, id: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            const user = await repo.findOne({
                where: {id},
                relations: ['roles', 'permissions'],
            });
            if (!user) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }
            user.password = "****"; // Hide password
            return user;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to retrieve user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    // Create a new user
    async create(tenantId: string, data: CreateUserDto, assignStaffRole: boolean = false) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);
            const roleRepo = conn.getRepository(Role);

            // Hash password if provided
            if (data.password) {
                data.password = await bcrypt.hash(data.password, 10);
            }

            // Ensure theme is set (default to 'light' if not provided)
            const userData = {
                ...data,
                theme: (data as any).theme || 'light', // Default theme for new users
            };

            const user = userRepo.create(userData);
            const savedUser = await userRepo.save(user);

            // If assignStaffRole is true, assign STAFF role
            if (assignStaffRole) {
                const staffRole = await roleRepo.findOne({ where: { name: 'STAFF' } });
                if (staffRole) {
                    savedUser.roles = [staffRole];
                    await userRepo.save(savedUser);
                }
            }

            savedUser.password = "****";
            return savedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            if (error.code === '23505') { // Unique violation
                throw new HttpException(
                    'User with this email, username, or mobile number already exists',
                    HttpStatus.CONFLICT,
                );
            }
            throw new HttpException(
                `Failed to create user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    // Update an existing user
    async update(tenantId: string, id: string, data: UpdateUserDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            const user = await repo.findOne({where: {id}});
            if (!user) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }

            repo.merge(user, data);
            const updatedUser = await repo.save(user);
            updatedUser.password = "****";
            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            if (error.code === '23505') { // Unique violation
                throw new HttpException(
                    'User with this email, username, or mobile number already exists',
                    HttpStatus.CONFLICT,
                );
            }
            throw new HttpException(
                `Failed to update user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    // Delete a user
    async remove(tenantId: string, id: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            const user = await repo.findOne({where: {id}});
            if (!user) {
                throw new NotFoundException(`User with ID ${id} not found`);
            }

            await repo.remove(user);
            return { message: `User with ID ${id} deleted successfully` };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to delete user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    async findOneByEmail(tenantId: string, email: string, includeRelations: boolean = true) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            // Find user with relations for login (roles and permissions needed)
            const user = await repo.findOne({
                where: { email },
                relations: includeRelations ? ['roles', 'permissions'] : [],
            });

            if (!user) {
                throw new NotFoundException(`User with email ${email} not found`);
            }

            // Check if user is active and not deleted
            if (!user.isActive) {
                throw new HttpException(
                    'User account is inactive',
                    HttpStatus.FORBIDDEN,
                );
            }

            if (user.isDeleted) {
                throw new HttpException(
                    'User account has been deleted',
                    HttpStatus.GONE,
                );
            }

            return user;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to retrieve user by email: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Link a role to a user
     * Automatically grants all role permissions to the user
     */
    async linkRole(tenantId: string, userId: string, roleId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userSchema = this.configService.get<string>('DB_SCHEMA_USER') || 'user';
            const userRepo = conn.getRepository(User);
            const roleRepo = conn.getRepository(Role);

            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });

            if (!user) {
                throw new NotFoundException(`User with ID ${userId} not found`);
            }

            const role = await roleRepo.findOne({ where: { id: roleId } });
            if (!role) {
                throw new NotFoundException(`Role with ID ${roleId} not found`);
            }

            // Check if already linked
            const isAlreadyLinked = user.roles?.some(r => r.id === role.id);
            if (isAlreadyLinked) {
                throw new HttpException(
                    'Role is already linked to this user',
                    HttpStatus.CONFLICT,
                );
            }

            // Verify role has at least one permission
            const rolePermissions = await conn.query(`
                SELECT COUNT(*) as count
                FROM "${userSchema}"."role_permissions"
                WHERE role_id = $1
            `, [roleId]);

            if (parseInt(rolePermissions[0]?.count || '0') === 0) {
                throw new HttpException(
                    `Role "${role.name}" must have at least one permission before it can be assigned to users`,
                    HttpStatus.BAD_REQUEST,
                );
            }

            // Link role to user
            if (!user.roles) {
                user.roles = [];
            }
            user.roles.push(role);
            await userRepo.save(user);

            // Automatically grant all role permissions to the user
            await conn.query(`
                INSERT INTO "${userSchema}"."user_permissions" ("user_id", "permission_id")
                SELECT $1, rp.permission_id
                FROM "${userSchema}"."role_permissions" rp
                WHERE rp.role_id = $2
                AND NOT EXISTS (
                    SELECT 1
                    FROM "${userSchema}"."user_permissions" up
                    WHERE up.user_id = $1 AND up.permission_id = rp.permission_id
                )
            `, [userId, roleId]);

            const updatedUser = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });
            
            if (!updatedUser) {
                throw new NotFoundException(`User with ID ${userId} not found after role assignment`);
            }
            
            updatedUser.password = '****';
            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to link role to user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Unlink a role from a user
     */
    async unlinkRole(tenantId: string, userId: string, roleId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);

            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['roles'],
            });

            if (!user) {
                throw new NotFoundException(`User with ID ${userId} not found`);
            }

            if (!user.roles) {
                user.roles = [];
            }

            user.roles = user.roles.filter(r => r.id !== roleId);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to unlink role from user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Link a permission to a user
     */
    async linkPermission(tenantId: string, userId: string, permissionId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);
            const permissionRepo = conn.getRepository(Permission);

            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['permissions'],
            });

            if (!user) {
                throw new NotFoundException(`User with ID ${userId} not found`);
            }

            const permission = await permissionRepo.findOne({ where: { id: permissionId } });
            if (!permission) {
                throw new NotFoundException(`Permission with ID ${permissionId} not found`);
            }

            // Check if already linked
            const isAlreadyLinked = user.permissions?.some(p => p.id === permission.id);
            if (isAlreadyLinked) {
                throw new HttpException(
                    'Permission is already linked to this user',
                    HttpStatus.CONFLICT,
                );
            }

            if (!user.permissions) {
                user.permissions = [];
            }
            user.permissions.push(permission);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to link permission to user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Unlink a permission from a user
     */
    async unlinkPermission(tenantId: string, userId: string, permissionId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);

            const user = await userRepo.findOne({
                where: { id: userId },
                relations: ['permissions'],
            });

            if (!user) {
                throw new NotFoundException(`User with ID ${userId} not found`);
            }

            if (!user.permissions) {
                user.permissions = [];
            }

            user.permissions = user.permissions.filter(p => p.id !== permissionId);
            const updatedUser = await userRepo.save(user);
            updatedUser.password = '****';
            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to unlink permission from user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Signup new BUYER user with email/password
     */
    async signup(tenantId: string, signupDto: any): Promise<User> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);
            const roleRepo = conn.getRepository(Role);

            // Check if user already exists
            const existingUser = await userRepo.findOne({
                where: [
                    { email: signupDto.email },
                    { userName: signupDto.userName },
                    { mobileNumber: signupDto.mobileNumber },
                ],
            });

            if (existingUser) {
                throw new HttpException(
                    'User with this email, username, or mobile number already exists',
                    HttpStatus.CONFLICT,
                );
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(signupDto.password, 10);

            // Create user
            const user = userRepo.create({
                firstName: signupDto.firstName,
                middleName: signupDto.middleName || undefined,
                lastName: signupDto.lastName,
                fullName: `${signupDto.firstName} ${signupDto.middleName || ''} ${signupDto.lastName}`.trim(),
                email: signupDto.email,
                password: hashedPassword,
                mobileNumber: signupDto.mobileNumber,
                userName: signupDto.userName,
                isActive: true,
                isDeleted: false,
                isFirstLogin: false, // BUYER users don't need to change password on first login
                oauthProvider: undefined,
                theme: 'light', // Default theme for new users
            }) as User;

            const savedUser = await userRepo.save(user) as User;

            // Assign BUYER role
            const buyerRole = await roleRepo.findOne({ where: { name: 'BUYER' } });
            if (buyerRole) {
                savedUser.roles = [buyerRole];
                await userRepo.save(savedUser);
            }

            savedUser.password = '****';
            return savedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            if (error.code === '23505') {
                throw new HttpException(
                    'User with this email, username, or mobile number already exists',
                    HttpStatus.CONFLICT,
                );
            }
            throw new HttpException(
                `Failed to signup user: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * OAuth signup (Google/Apple) for BUYER role
     */
    async oauthSignup(tenantId: string, oauthDto: any): Promise<User> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const userRepo = conn.getRepository(User);
            const roleRepo = conn.getRepository(Role);

            // Check if user already exists by OAuth ID or email
            const existingUser = await userRepo.findOne({
                where: [
                    { oauthId: oauthDto.oauthId, oauthProvider: oauthDto.provider },
                    { email: oauthDto.email },
                ],
            });

            if (existingUser) {
                // If user exists but OAuth not linked, link it
                if (!existingUser.oauthId) {
                    existingUser.oauthId = oauthDto.oauthId;
                    existingUser.oauthProvider = oauthDto.provider;
                    await userRepo.save(existingUser);
                }
                existingUser.password = '****';
                return existingUser;
            }

            // Generate username if not provided
            const userName = oauthDto.userName || 
                `${oauthDto.firstName.toLowerCase()}_${oauthDto.lastName.toLowerCase()}_${Date.now()}`;

            // Create user (no password for OAuth users)
            const user = userRepo.create({
                firstName: oauthDto.firstName,
                middleName: oauthDto.middleName || undefined,
                lastName: oauthDto.lastName,
                fullName: `${oauthDto.firstName} ${oauthDto.middleName || ''} ${oauthDto.lastName}`.trim(),
                email: oauthDto.email,
                password: '', // OAuth users don't have passwords
                mobileNumber: oauthDto.mobileNumber || `oauth_${oauthDto.oauthId}`,
                userName: userName,
                isActive: true,
                isDeleted: false,
                isFirstLogin: false, // OAuth users don't need password change
                oauthProvider: oauthDto.provider,
                oauthId: oauthDto.oauthId,
                theme: 'light', // Default theme for new users
            }) as User;

            const savedUser = await userRepo.save(user) as User;

            // Assign BUYER role
            const buyerRole = await roleRepo.findOne({ where: { name: 'BUYER' } });
            if (buyerRole) {
                savedUser.roles = [buyerRole];
                await userRepo.save(savedUser);
            }

            savedUser.password = '****';
            return savedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            if (error.code === '23505') {
                throw new HttpException(
                    'User with this email or username already exists',
                    HttpStatus.CONFLICT,
                );
            }
            throw new HttpException(
                `Failed to signup user via OAuth: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Update user theme preference
     */
    async updateTheme(tenantId: string, userId: string, updateThemeDto: UpdateThemeDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(User);

            const user = await repo.findOne({
                where: {id: userId},
            });

            if (!user) {
                throw new NotFoundException(`User with ID ${userId} not found`);
            }

            // Update theme
            user.theme = updateThemeDto.theme;
            const updatedUser = await repo.save(user);

            // Remove sensitive data
            updatedUser.password = "****";
            return {
                ...updatedUser,
                message: 'Theme updated successfully',
            };
        } catch (error) {
            if (error instanceof HttpException || error instanceof NotFoundException) {
                throw error;
            }
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to update theme: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}
