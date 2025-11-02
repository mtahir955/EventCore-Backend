import {MiddlewareConsumer, Module} from '@nestjs/common';
import {ConfigModule, ConfigService} from '@nestjs/config';
import configuration from '@app/commons/config/configuration';

import {UserController} from './controllers/user.controller';
import {UserService} from './services/user.service';
import {createTenantConnection} from './tenant/tenant-database.provider';
import {TenantMiddleware} from "@app/commons/middleware/tenant.middleware";

@Module({
    imports: [ConfigModule.forRoot({
        isGlobal: true, load: [configuration], envFilePath: '.env', // root env file
    }),], controllers: [UserController], providers: [UserService, {
        provide: 'TENANT_CONNECTION_FACTORY',
        useFactory: (configService: ConfigService) => createTenantConnection(configService),
        inject: [ConfigService],
    },],
})
export class UserServiceModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(TenantMiddleware)
            .forRoutes('users'); // 👈 applies to all /users/* routes
    }
}
