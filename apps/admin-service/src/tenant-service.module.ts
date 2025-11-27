import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {JwtModule} from '@nestjs/jwt';
import {ConfigModule, ConfigService} from '@nestjs/config';
import {TenantController} from "./controllers/tenant.controller";
import {Tenant} from "./entities/tenant.entity";
import {TenantService} from "./services/tenant.service";
import {TenantConnectionService} from "./services/tenant-connection.service";
import {RbacService} from './services/rbac.service';
import {SuperAdminService} from './services/super-admin.service';
import {TenantInitService} from './services/tenant-init.service';
import {TenantDatabaseInitService} from './services/tenant-database-init.service';
import {CommonsModule} from '@app/commons';
import {SuperAdminGuard} from './guard/super-admin.guard';
import {FileUploadService} from './services/file-upload.service';


@Module({
    imports: [
        TypeOrmModule.forFeature([Tenant]),
        CommonsModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET') || 'your-secret-key',
                signOptions: { expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1h') as any },
            }),
        }),
    ],
    controllers: [TenantController],
    providers: [
        TenantService, 
        TenantConnectionService, 
        RbacService, 
        SuperAdminService, 
        TenantInitService,
        TenantDatabaseInitService,
        SuperAdminGuard,
        FileUploadService,
    ],
    exports: [
        TenantService, 
        TenantConnectionService, 
        RbacService, 
        SuperAdminService, 
        TenantInitService,
        TenantDatabaseInitService,
    ],
})
export class TenantServiceModule {
}
