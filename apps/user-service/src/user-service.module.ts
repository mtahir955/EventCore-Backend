import {MiddlewareConsumer, Module, OnApplicationShutdown} from '@nestjs/common';
import {ConfigModule, ConfigService} from '@nestjs/config';
import configuration from '@app/commons/config/configuration';

import {UserController} from './controllers/user.controller';
import {RoleController} from './controllers/role.controller';
import {PermissionController} from './controllers/permission.controller';
import {EndpointPermissionController} from './controllers/endpoint-permission.controller';
import {UserService} from './services/user.service';
import {RoleService} from './services/role.service';
import {PermissionService} from './services/permission.service';
import {EndpointPermissionService} from './services/endpoint-permission.service';
import {createTenantConnection, closeAllConnections} from './tenant/tenant-database.provider';
import {TenantMiddleware} from "@app/commons/middleware/tenant.middleware";
import {APP_GUARD} from "@nestjs/core";
import {JwtAuthGuard} from "@app/commons/guard/jwt.auth.guard";
import {PermissionGuard} from './guard/permission.guard';
import {JwtModule} from "@nestjs/jwt";


@Module({
    imports: [ConfigModule.forRoot({
        isGlobal: true, load: [configuration], envFilePath: '.env', // root env file
    }),JwtModule.registerAsync({
        imports: [ConfigModule], inject: [ConfigService], useFactory: (config: ConfigService) => ({
            secret: config.get<string>('JWT_SECRET') || 'your-secret-key',
            signOptions: {expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1h') as any},
        }),
    }),], 
    controllers: [UserController, RoleController, PermissionController, EndpointPermissionController], 
    providers: [
        UserService, 
        RoleService, 
        PermissionService,
        EndpointPermissionService,
        {
            provide: 'TENANT_CONNECTION_FACTORY',
            useFactory: (configService: ConfigService) => createTenantConnection(configService),
            inject: [ConfigService],
        }, 
        {
            provide: APP_GUARD, 
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: PermissionGuard,
        },
    ],
})
export class UserServiceModule implements OnApplicationShutdown {
    private readonly logger = console;

    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(TenantMiddleware)
            .forRoutes('users', 'roles', 'permissions', 'endpoint-permissions'); // 👈 applies to all routes
    }

    async onApplicationShutdown(signal?: string) {
        this.logger.log(`🔄 User Service shutting down${signal ? ` (signal: ${signal})` : ''}...`);
        await closeAllConnections();
        this.logger.log('✅ User Service shutdown completed');
    }
}
