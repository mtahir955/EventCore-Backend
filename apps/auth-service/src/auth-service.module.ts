import {MiddlewareConsumer, Module, OnApplicationShutdown} from '@nestjs/common';
import {ConfigModule, ConfigService} from '@nestjs/config';
import configuration from '@app/commons/config/configuration';
import {JwtModule} from '@nestjs/jwt';
import {HttpModule} from '@nestjs/axios';

import {createTenantConnection, closeAllConnections} from './tenant/tenant-database.provider';
import {AuthController} from './controllers/auth.controller';
import {AuthService} from './services/auth.service';
import {TenantMiddleware} from "@app/commons/middleware/tenant.middleware";
import {JwtAuthGuard} from "@app/commons/guard/jwt.auth.guard";
import {APP_GUARD} from "@nestjs/core";


@Module({
    imports: [ConfigModule.forRoot({
        isGlobal: true, load: [configuration], envFilePath: '.env',
    }), HttpModule, JwtModule.registerAsync({
        imports: [ConfigModule], inject: [ConfigService], useFactory: (config: ConfigService) => ({
            secret: config.get<string>('JWT_SECRET') || 'your-secret-key',
            signOptions: {expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1h') as any},
        }),
    }),], controllers: [AuthController], providers: [AuthService, {
        provide: 'TENANT_CONNECTION_FACTORY',
        useFactory: (configService: ConfigService) => createTenantConnection(configService),
        inject: [ConfigService],
    }, {
        provide: APP_GUARD, useClass: JwtAuthGuard,
    },],
})
export class AuthServiceModule implements OnApplicationShutdown {
    private readonly logger = console;

    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(TenantMiddleware)
            .forRoutes('auth'); // 👈 applies to all /auth/* routes
    }

    async onApplicationShutdown(signal?: string) {
        this.logger.log(`🔄 Auth Service shutting down${signal ? ` (signal: ${signal})` : ''}...`);
        await closeAllConnections();
        this.logger.log('✅ Auth Service shutdown completed');
    }
}
