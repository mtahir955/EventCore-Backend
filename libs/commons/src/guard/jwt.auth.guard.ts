import {
    BadRequestException,
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IS_PUBLIC_KEY } from '@app/commons/decorators/guard.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
    ) {}

    canActivate(context: ExecutionContext): boolean {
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
            request.user = this.jwtService.verify(token, {
                secret: this.configService.get<string>('JWT_SECRET'),
            });
            return true;
        } catch (err) {
            throw new UnauthorizedException('Invalid or expired token');
        }
    }
}
