import { Inject, Injectable, NotFoundException, HttpException, HttpStatus, ConflictException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Permission } from '../entities/permission.entity';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { UpdatePermissionDto } from '../dto/update-permission.dto';
import { QueryPermissionDto } from '../dto/query-permission.dto';

@Injectable()
export class PermissionService {
    constructor(
        @Inject('TENANT_CONNECTION_FACTORY')
        private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Create a new permission
     */
    async create(tenantId: string, createPermissionDto: CreatePermissionDto): Promise<Permission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Permission);

            // Check if permission with same name already exists
            const existing = await repo.findOne({ where: { name: createPermissionDto.name } });
            if (existing) {
                throw new ConflictException(`Permission with name "${createPermissionDto.name}" already exists`);
            }

            const permission = repo.create(createPermissionDto);
            return await repo.save(permission);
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
                `Failed to create permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get all permissions with search and pagination
     */
    async findAll(tenantId: string, queryDto: QueryPermissionDto) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Permission);

            const { search, page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC' } = queryDto;
            const skip = (page - 1) * limit;

            const queryBuilder = repo.createQueryBuilder('permission');

            // Apply search filter
            if (search) {
                queryBuilder.where(
                    '(permission.name ILIKE :search OR permission.description ILIKE :search)',
                    { search: `%${search}%` }
                );
            }

            // Apply sorting
            const validSortFields = ['name', 'description', 'id'];
            const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
            queryBuilder.orderBy(`permission.${sortField}`, sortOrder);

            // Get total count
            const total = await queryBuilder.getCount();

            // Apply pagination
            queryBuilder.skip(skip).take(limit);

            // Load roles relation
            queryBuilder.leftJoinAndSelect('permission.roles', 'roles');

            const permissions = await queryBuilder.getMany();

            return {
                data: permissions,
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
                `Failed to retrieve permissions: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get a single permission by ID
     */
    async findOne(tenantId: string, id: string): Promise<Permission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Permission);

            const permission = await repo.findOne({
                where: { id },
                relations: ['roles'],
            });

            if (!permission) {
                throw new NotFoundException(`Permission with ID ${id} not found`);
            }

            return permission;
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
                `Failed to retrieve permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Update a permission
     */
    async update(tenantId: string, id: string, updatePermissionDto: UpdatePermissionDto): Promise<Permission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Permission);

            const permission = await repo.findOne({ where: { id } });
            if (!permission) {
                throw new NotFoundException(`Permission with ID ${id} not found`);
            }

            // Check if new name conflicts with existing permission
            if (updatePermissionDto.name && updatePermissionDto.name !== permission.name) {
                const existing = await repo.findOne({ where: { name: updatePermissionDto.name } });
                if (existing) {
                    throw new ConflictException(`Permission with name "${updatePermissionDto.name}" already exists`);
                }
            }

            repo.merge(permission, updatePermissionDto);
            return await repo.save(permission);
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
                `Failed to update permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Delete a permission
     */
    async remove(tenantId: string, id: string): Promise<{ message: string }> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(Permission);

            const permission = await repo.findOne({ where: { id } });
            if (!permission) {
                throw new NotFoundException(`Permission with ID ${id} not found`);
            }

            await repo.remove(permission);
            return { message: `Permission with ID ${id} deleted successfully` };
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
                `Failed to delete permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}

