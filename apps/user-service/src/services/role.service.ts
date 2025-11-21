import { Inject, Injectable, NotFoundException, HttpException, HttpStatus, ConflictException } from '@nestjs/common';
import { DataSource, Like, Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { QueryRoleDto } from '../dto/query-role.dto';
import { LinkRolePermissionDto } from '../dto/link-role-permission.dto';

@Injectable()
export class RoleService {
    constructor(
        @Inject('TENANT_CONNECTION_FACTORY')
        private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Create a new role
     */
    async create(tenantId: string, createRoleDto: CreateRoleDto): Promise<Role> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Role);

            // Check if role with same name already exists
            const existing = await repo.findOne({ where: { name: createRoleDto.name } });
            if (existing) {
                throw new ConflictException(`Role with name "${createRoleDto.name}" already exists`);
            }

            const role = repo.create(createRoleDto);
            return await repo.save(role);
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
                `Failed to create role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get all roles with search and pagination
     */
    async findAll(tenantId: string, queryDto: QueryRoleDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Role);

            const { search, page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC' } = queryDto;
            const skip = (page - 1) * limit;

            const queryBuilder = repo.createQueryBuilder('role');

            // Apply search filter
            if (search) {
                queryBuilder.where(
                    '(role.name ILIKE :search OR role.description ILIKE :search)',
                    { search: `%${search}%` }
                );
            }

            // Apply sorting
            const validSortFields = ['name', 'description', 'id'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`role.${sortField}`, sortOrder);

            // Get total count
            const total = await queryBuilder.getCount();

            // Apply pagination
            queryBuilder.skip(skip).take(limit);

            // Load permissions relation
            queryBuilder.leftJoinAndSelect('role.permissions', 'permissions');

            const roles = await queryBuilder.getMany();

            return {
                data: roles,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            // Handle tenant suspension errors
            if (error.message && error.message.includes('suspended')) {
                throw new HttpException(
                    error.message,
                    HttpStatus.FORBIDDEN,
                );
            }
            throw new HttpException(
                `Failed to retrieve roles: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get a single role by ID
     */
    async findOne(tenantId: string, id: string): Promise<Role> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Role);

            const role = await repo.findOne({
                where: { id },
                relations: ['permissions'],
            });

            if (!role) {
                throw new NotFoundException(`Role with ID ${id} not found`);
            }

            return role;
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
                `Failed to retrieve role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Update a role
     */
    async update(tenantId: string, id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Role);

            const role = await repo.findOne({ where: { id } });
            if (!role) {
                throw new NotFoundException(`Role with ID ${id} not found`);
            }

            // Check if new name conflicts with existing role
            if (updateRoleDto.name && updateRoleDto.name !== role.name) {
                const existing = await repo.findOne({ where: { name: updateRoleDto.name } });
                if (existing) {
                    throw new ConflictException(`Role with name "${updateRoleDto.name}" already exists`);
                }
            }

            repo.merge(role, updateRoleDto);
            return await repo.save(role);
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
                `Failed to update role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Delete a role
     */
    async remove(tenantId: string, id: string): Promise<{ message: string }> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Role);

            const role = await repo.findOne({ where: { id } });
            if (!role) {
                throw new NotFoundException(`Role with ID ${id} not found`);
            }

            await repo.remove(role);
            return { message: `Role with ID ${id} deleted successfully` };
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
                `Failed to delete role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Link a permission to a role
     */
    async linkPermission(tenantId: string, linkDto: LinkRolePermissionDto): Promise<Role> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const roleRepo = conn.getRepository(Role);
            const permissionRepo = conn.getRepository(Permission);

            const role = await roleRepo.findOne({
                where: { id: linkDto.roleId },
                relations: ['permissions'],
            });

            if (!role) {
                throw new NotFoundException(`Role with ID ${linkDto.roleId} not found`);
            }

            const permission = await permissionRepo.findOne({
                where: { id: linkDto.permissionId },
            });

            if (!permission) {
                throw new NotFoundException(`Permission with ID ${linkDto.permissionId} not found`);
            }

            // Check if already linked
            const isAlreadyLinked = role.permissions.some(p => p.id === permission.id);
            if (isAlreadyLinked) {
                throw new ConflictException('Permission is already linked to this role');
            }

            role.permissions.push(permission);
            return await roleRepo.save(role);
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
                `Failed to link permission to role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Unlink a permission from a role
     */
    async unlinkPermission(tenantId: string, linkDto: LinkRolePermissionDto): Promise<Role> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const roleRepo = conn.getRepository(Role);

            const role = await roleRepo.findOne({
                where: { id: linkDto.roleId },
                relations: ['permissions'],
            });

            if (!role) {
                throw new NotFoundException(`Role with ID ${linkDto.roleId} not found`);
            }

            role.permissions = role.permissions.filter(p => p.id !== linkDto.permissionId);
            return await roleRepo.save(role);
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
                `Failed to unlink permission from role: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}

