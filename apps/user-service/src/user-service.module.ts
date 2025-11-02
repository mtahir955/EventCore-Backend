import {MiddlewareConsumer, Module} from '@nestjs/common';
import {ConfigModule, ConfigService} from '@nestjs/config';
import configuration from '@app/commons/config/configuration';

import {UserController} from './controllers/user.controller';
import {UserService} from './services/user.service';
import {createTenantConnection} from './tenant/tenant-database.provider';
import {TenantMiddleware} from "@app/commons/middleware/tenant.middleware";
import {APP_GUARD} from "@nestjs/core";
import {JwtAuthGuard} from "@app/commons/guard/jwt.auth.guard";
import {JwtModule} from "@nestjs/jwt";


@Module({
    imports: [ConfigModule.forRoot({
        isGlobal: true, load: [configuration], envFilePath: '.env', // root env file
    }),JwtModule.registerAsync({
        imports: [ConfigModule], inject: [ConfigService], useFactory: (config: ConfigService) => ({
            secret: config.get<string>('JWT_SECRET'),
            signOptions: {expiresIn: config.get<string>('JWT_EXPIRES_IN') || '1h'},
        }),
    }),], controllers: [UserController], providers: [UserService, {
        provide: 'TENANT_CONNECTION_FACTORY',
        useFactory: (configService: ConfigService) => createTenantConnection(configService),
        inject: [ConfigService],
    }, {
        provide: APP_GUARD, useClass: JwtAuthGuard,
    },],
})
export class UserServiceModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(TenantMiddleware)
            .forRoutes('users'); // 👈 applies to all /users/* routes
    }
}
