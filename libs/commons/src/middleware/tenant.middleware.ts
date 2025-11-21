import {Injectable, NestMiddleware} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";

@Injectable()
export class TenantMiddleware implements NestMiddleware {
    private readonly superAdminTenantId: string;

    constructor(private readonly configService: ConfigService) {
        // Get super admin tenant ID from config or use default
        this.superAdminTenantId = this.configService.get<string>('SUPER_ADMIN_TENANT_ID') || 
                                   this.configService.get<string>('superAdminTenantId') ||
                                   '9923a60e-1049-412c-a67c-386157b63ed8';
    }

    use(req: any, res: any, next: () => void) {
        let tenantId = req.headers['x-tenant-id'];
        
        // If no tenant ID provided, use super admin tenant ID as default
        if (!tenantId) {
            tenantId = this.superAdminTenantId;
        }
        
        req.tenantId = tenantId;
        next();
    }
}
