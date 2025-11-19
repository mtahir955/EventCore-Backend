import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {TenantController} from "./controllers/tenant.controller";
import {Tenant} from "./entities/tenant.entity";
import {TenantService} from "./services/tenant.service";
import {TenantConnectionService} from "./services/tenant-connection.service";


@Module({
    imports: [TypeOrmModule.forFeature([Tenant]),
    ],
    controllers: [TenantController],
    providers: [TenantService, TenantConnectionService],
    exports: [TenantService, TenantConnectionService],
})
export class TenantServiceModule {
}
