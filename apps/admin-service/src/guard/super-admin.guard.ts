import {
    CanActivate,
    ExecutionContext,
    Injectable,
    ForbiddenException,
    Logger,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

@Injectable()
export class SuperAdminGuard implements CanActivate {
    private readonly logger = new Logger(SuperAdminGuard.name);

    constructor(
        private readonly configService: ConfigService,
        private readonly dataSource: DataSource,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.userId) {
            throw new UnauthorizedException('User not authenticated');
        }

        try {
            const schemaUser = this.configService.get<string>('DB_SCHEMA_USER') || 'user';
            
            // Check if user has SUPER_ADMIN role
            const roleCheck = await this.dataSource.query(`
                SELECT COUNT(*) as count
                FROM "${schemaUser}"."user_roles" ur
                JOIN "${schemaUser}"."roles" r ON r.id = ur.role_id
                WHERE ur.user_id = $1 AND r.name = 'SUPER_ADMIN'
            `, [user.userId]);

            if (parseInt(roleCheck[0]?.count || '0') > 0) {
                return true;
            }

            // Check if user has ALL permission (which SUPER_ADMIN has)
            const permissionCheck = await this.dataSource.query(`
                SELECT COUNT(*) as count
                FROM "${schemaUser}"."user_permissions" up
                JOIN "${schemaUser}"."permissions" p ON p.id = up.permission_id
                WHERE up.user_id = $1 AND p.name = 'ALL'
            `, [user.userId]);

            if (parseInt(permissionCheck[0]?.count || '0') > 0) {
                return true;
            }

            throw new ForbiddenException('Access denied. Super Admin privileges required.');
        } catch (error) {
            if (error instanceof ForbiddenException || error instanceof UnauthorizedException) {
                throw error;
            }
            this.logger.error(`Error checking super admin access: ${error.message}`);
            throw new ForbiddenException('Unable to verify super admin privileges');
        }
    }
}

