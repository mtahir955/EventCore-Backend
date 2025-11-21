import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {TenantController} from "./controllers/tenant.controller";
import {Tenant} from "./entities/tenant.entity";
import {TenantService} from "./services/tenant.service";
import {TenantConnectionService} from "./services/tenant-connection.service";
import {RbacService} from './services/rbac.service';
import {SuperAdminService} from './services/super-admin.service';
import {TenantInitService} from './services/tenant-init.service';
import {TenantDatabaseInitService} from './services/tenant-database-init.service';
import {CommonsModule} from '@app/commons';


@Module({
    imports: [
        TypeOrmModule.forFeature([Tenant]),
        CommonsModule,
    ],
    controllers: [TenantController],
    providers: [
        TenantService, 
        TenantConnectionService, 
        RbacService, 
        SuperAdminService, 
        TenantInitService,
        TenantDatabaseInitService,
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
