import {
    BadRequestException,
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    Optional,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IS_PUBLIC_KEY } from '@app/commons/decorators/guard.decorator';
import { DataSource } from 'typeorm';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
        @Optional() @Inject('TENANT_CONNECTION_FACTORY') 
        private readonly tenantConnectionFactory?: (tenantId: string, schema?: string) => Promise<DataSource>,
        @Optional() @Inject(DataSource)
        private readonly mainDataSource?: DataSource, // For admin-service which uses main DB
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        // 🔹 1. Tenant ID - use default if not provided
        let tenantId = request.headers['x-tenant-id'];
        if (!tenantId) {
            // Use super admin tenant ID as default
            tenantId = this.configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                       '9923a60e-1049-412c-a67c-386157b63ed8';
        }
        request.tenantId = tenantId;

        // 🔹 2. Check if route is public
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            // ✅ Tenant ID required but no JWT check
            return true;
        }

        // 🔹 3. Enforce JWT on protected routes
        const authHeader = request.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('Missing Authorization header');

        const [, token] = authHeader.split(' ');
        if (!token) throw new UnauthorizedException('Invalid token format');

        try {
            // Verify JWT signature and expiration
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get<string>('JWT_SECRET'),
            });
            
            // 🔹 4. Check if token is revoked in database (if factory or DataSource is available)
            if (this.tenantConnectionFactory || (this.mainDataSource && this.mainDataSource.isInitialized)) {
                const isTokenValid = await this.validateTokenInDatabase(tenantId, token, payload.userId || payload.sub);
                if (!isTokenValid) {
                    throw new UnauthorizedException('Session has been revoked. Please login again.');
                }
            }
            
            request.user = payload;
            return true;
        } catch (err) {
            if (err instanceof UnauthorizedException) {
                throw err;
            }
            throw new UnauthorizedException('Invalid or expired token');
        }
    }

    /**
     * Validate token against database to check if it's been revoked
     */
    private async validateTokenInDatabase(tenantId: string, token: string, userId: string): Promise<boolean> {
        try {
            let dataSource: DataSource;
            const authSchema = this.configService.get<string>('DB_SCHEMA_AUTH') || 'auth';
            
            // Use tenant connection factory if available (auth-service, user-service)
            // Otherwise use main DataSource (admin-service)
            if (this.tenantConnectionFactory) {
                dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
            } else if (this.mainDataSource && this.mainDataSource.isInitialized) {
                dataSource = this.mainDataSource;
            } else {
                // No database connection available - skip validation
                console.warn('No database connection available for token validation');
                return true;
            }
            
            // Check if token exists and is active
            const result = await dataSource.query(
                `SELECT id, is_active, is_revoked, is_expired, expires_at 
                 FROM "${authSchema}"."auth_tokens" 
                 WHERE token = $1 AND user_id = $2 
                 LIMIT 1`,
                [token, userId]
            );

            if (!result || result.length === 0) {
                // Token not found in database - could be old token before tracking was implemented
                // For security, we should reject unknown tokens
                // But for backward compatibility, allow it for now
                console.warn(`Token not found in database for user ${userId}`);
                return true; // TODO: Consider making this configurable - fail closed in production
            }

            const tokenRecord = result[0];
            
            // Check if token is still valid
            if (!tokenRecord.is_active || tokenRecord.is_revoked || tokenRecord.is_expired) {
                return false;
            }

            // Check if token has expired
            if (tokenRecord.expires_at && new Date(tokenRecord.expires_at) < new Date()) {
                return false;
            }

            return true;
        } catch (error) {
            // Log error but don't block the request - fail open for availability
            // In production, you might want to fail closed for security
            console.error(`Token validation error: ${error.message}`);
            // For now, allow the request if database check fails (availability over strict security)
            // TODO: Consider making this configurable
            return true;
        }
    }
}
