import { Inject, Injectable, NotFoundException, HttpException, HttpStatus, ConflictException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { EndpointPermission } from '../entities/endpoint-permission.entity';
import { CreateEndpointPermissionDto } from '../dto/create-endpoint-permission.dto';
import { UpdateEndpointPermissionDto } from '../dto/update-endpoint-permission.dto';

@Injectable()
export class EndpointPermissionService {
    constructor(
        @Inject('TENANT_CONNECTION_FACTORY')
        private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Create a new endpoint-permission mapping
     */
    async create(tenantId: string, createDto: CreateEndpointPermissionDto): Promise<EndpointPermission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            // Check if mapping already exists
            const existing = await repo.findOne({
                where: {
                    method: createDto.method,
                    endpoint: createDto.endpoint,
                    controller: createDto.controller,
                    action: createDto.action,
                },
            });

            if (existing) {
                throw new ConflictException(
                    `Endpoint permission mapping already exists for ${createDto.method} ${createDto.endpoint}`
                );
            }

            const endpointPermission = repo.create(createDto);
            return await repo.save(endpointPermission);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to create endpoint permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get all endpoint-permission mappings
     */
    async findAll(tenantId: string) {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            return await repo.find({
                where: { isActive: true },
                relations: ['permission'],
                order: { controller: 'ASC', action: 'ASC' },
            });
        } catch (error) {
            throw new HttpException(
                `Failed to retrieve endpoint permissions: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get endpoint-permission mapping by ID
     */
    async findOne(tenantId: string, id: string): Promise<EndpointPermission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            const endpointPermission = await repo.findOne({
                where: { id },
                relations: ['permission'],
            });

            if (!endpointPermission) {
                throw new NotFoundException(`Endpoint permission with ID ${id} not found`);
            }

            return endpointPermission;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to retrieve endpoint permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Get required permission for an endpoint
     */
    async getRequiredPermission(
        tenantId: string,
        method: string,
        endpoint: string,
        controller: string,
        action: string,
    ): Promise<string | null> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            // Normalize endpoint (remove query params, handle path params)
            const normalizedEndpoint = this.normalizeEndpoint(endpoint);

            const mapping = await repo.findOne({
                where: {
                    method: method.toUpperCase(),
                    controller,
                    action,
                    isActive: true,
                },
                relations: ['permission'],
            });

            // Also try to match by endpoint pattern
            if (!mapping) {
                const allMappings = await repo.find({
                    where: {
                        method: method.toUpperCase(),
                        isActive: true,
                    },
                    relations: ['permission'],
                });

                // Try to find a match using pattern matching
                for (const map of allMappings) {
                    if (this.matchesEndpoint(normalizedEndpoint, map.endpoint)) {
                        return map.permission.name;
                    }
                }
            }

            return mapping ? mapping.permission.name : null;
        } catch (error) {
            // On error, return null (no permission required)
            return null;
        }
    }

    /**
     * Update endpoint-permission mapping
     */
    async update(
        tenantId: string,
        id: string,
        updateDto: UpdateEndpointPermissionDto,
    ): Promise<EndpointPermission> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            const endpointPermission = await repo.findOne({ where: { id } });
            if (!endpointPermission) {
                throw new NotFoundException(`Endpoint permission with ID ${id} not found`);
            }

            repo.merge(endpointPermission, updateDto);
            return await repo.save(endpointPermission);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to update endpoint permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Delete endpoint-permission mapping
     */
    async remove(tenantId: string, id: string): Promise<{ message: string }> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            const repo = conn.getRepository(EndpointPermission);

            const endpointPermission = await repo.findOne({ where: { id } });
            if (!endpointPermission) {
                throw new NotFoundException(`Endpoint permission with ID ${id} not found`);
            }

            await repo.remove(endpointPermission);
            return { message: `Endpoint permission with ID ${id} deleted successfully` };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to delete endpoint permission: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Normalize endpoint for matching
     */
    private normalizeEndpoint(endpoint: string): string {
        // Remove query parameters
        return endpoint.split('?')[0];
    }

    /**
     * Check if actual endpoint matches the pattern
     */
    private matchesEndpoint(actual: string, pattern: string): boolean {
        // Convert pattern to regex (replace :param with .+)
        const regexPattern = pattern
            .replace(/:[^/]+/g, '[^/]+')
            .replace(/\//g, '\\/');
        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(actual);
    }
}

