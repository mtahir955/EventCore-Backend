import {BadRequestException, CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import {Reflector} from '@nestjs/core';
import {JwtService} from '@nestjs/jwt';
import {ConfigService} from '@nestjs/config';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
    ) {}

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const handler = context.getHandler();

        // 1. Check for public metadata
        const isPublic = this.reflector.get<boolean>('isPublic', handler);
        if (isPublic) return true; // allow access without auth

        // 2. Check tenant header
        const tenantId = request.headers['x-tenant-id'];
        if (!tenantId) throw new BadRequestException('Missing X-Tenant-ID header');
        request.tenantId = tenantId;

        // 3. Check Authorization header
        const authHeader = request.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('Missing Authorization header');

        const [, token] = authHeader.split(' ');
        if (!token) throw new UnauthorizedException('Invalid token');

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
