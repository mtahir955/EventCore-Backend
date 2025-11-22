import {
    CanActivate,
    ExecutionContext,
    Injectable,
    ForbiddenException,
    Logger,
    Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { REQUIRE_PERMISSION_KEY, PERMISSIONS_KEY } from '@app/commons/decorators/permission.decorator';
import { IS_PUBLIC_KEY } from '@app/commons/decorators/guard.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
    private readonly logger = new Logger(PermissionGuard.name);

    constructor(
        private readonly reflector: Reflector,
        private readonly configService: ConfigService,
        @Inject('TENANT_CONNECTION_FACTORY')
        private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        // Skip if route is public
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            return true;
        }

        // Get user from request (set by JwtAuthGuard)
        const user = request.user;
        if (!user || !user.userId) {
            // If no user, let JwtAuthGuard handle it
            return true;
        }

        const tenantId = request.tenantId;
        if (!tenantId) {
            this.logger.warn('No tenant ID found in request');
            return true; // Let other guards handle this
        }

        // Check if user has ALL permission from token (quick check)
        if (user.permissions && Array.isArray(user.permissions) && user.permissions.includes('ALL')) {
            return true;
        }

        // Get required permission from decorator
        const requiredPermission = this.reflector.getAllAndOverride<string>(REQUIRE_PERMISSION_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // If no permission requirement specified, allow access
        if (!requiredPermission && !requiredPermissions) {
            return true;
        }

        try {
            // Get user's permissions from database
            const userPermissions = await this.getUserPermissions(tenantId, user.userId);

            // Check if user has ALL permission (super admin)
            if (userPermissions.includes('ALL')) {
                return true;
            }

            // Check single permission requirement
            if (requiredPermission) {
                if (!userPermissions.includes(requiredPermission)) {
                    throw new ForbiddenException(
                        `Access denied. Required permission: ${requiredPermission}`
                    );
                }
                return true;
            }

            // Check multiple permissions (user needs at least one)
            if (requiredPermissions && requiredPermissions.length > 0) {
                const hasAnyPermission = requiredPermissions.some(perm => 
                    userPermissions.includes(perm)
                );
                if (!hasAnyPermission) {
                    throw new ForbiddenException(
                        `Access denied. Required one of: ${requiredPermissions.join(', ')}`
                    );
                }
                return true;
            }

            return true;
        } catch (error) {
            if (error instanceof ForbiddenException) {
                throw error;
            }
            this.logger.error(`Error checking permissions: ${error.message}`);
            // On error, deny access for security
            throw new ForbiddenException('Unable to verify permissions');
        }
    }

    private async getUserPermissions(tenantId: string, userId: string): Promise<string[]> {
        try {
            const conn = await this.tenantConnectionFactory(tenantId, 'user');
            
            // Get all permissions in one optimized query (following best practices)
            // Filter out null/empty names to prevent errors
            const userSchema = this.configService.get<string>('DB_SCHEMA_USER') || 'user';
            const allPermissionsResult = await conn.query(`
                -- Permissions from roles
                SELECT DISTINCT p.name
                FROM "${userSchema}"."user_roles" ur
                JOIN "${userSchema}"."role_permissions" rp ON rp.role_id = ur.role_id
                JOIN "${userSchema}"."permissions" p ON p.id = rp.permission_id
                WHERE ur.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                UNION
                
                -- Direct user permissions
                SELECT DISTINCT p.name
                FROM "${userSchema}"."user_permissions" up
                JOIN "${userSchema}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1
                AND p.name IS NOT NULL
                AND p.name != ''
                
                ORDER BY name
            `, [userId]);

            const permissions = allPermissionsResult.map((row: any) => row.name);

            // Check for ALL permission (grants everything - following RBAC best practices)
            if (permissions.includes('ALL')) {
                return ['ALL'];
            }

            return permissions;
        } catch (error) {
            this.logger.error(`Error fetching user permissions: ${error.message}`);
            return [];
        }
    }
}

