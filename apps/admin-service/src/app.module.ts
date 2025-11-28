import {Logger, Module, OnApplicationBootstrap, OnApplicationShutdown} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {DataSource} from 'typeorm';
import {ConfigModule, ConfigService} from '@nestjs/config';
import {Tenant} from './entities/tenant.entity';
import {TenantServiceModule} from './tenant-service.module';
import {RbacService} from './services/rbac.service';
import {SuperAdminService} from './services/super-admin.service';
import {TenantInitService} from './services/tenant-init.service';
import {TenantConnectionService} from './services/tenant-connection.service';
import {JwtAuthGuard} from '@app/commons/guard/jwt.auth.guard';
import {APP_GUARD, APP_INTERCEPTOR} from '@nestjs/core';
import {JwtModule} from '@nestjs/jwt';
import {TransformResponseInterceptor} from './interceptors/transform-response.interceptor';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }), 
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET') || 'your-secret-key',
                signOptions: { expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1h') as any },
            }),
        }),
        TypeOrmModule.forRootAsync({
        imports: [ConfigModule], inject: [ConfigService], useFactory: async (config: ConfigService) => {
            const dbType = config.get<'postgres'>('DB_TYPE')!;
            const dbHost = config.get<string>('DB_HOST')!;
            const dbPort = parseInt(config.get<string>('DB_PORT')!, 10);
            const dbUser = config.get<string>('DB_USERNAME')!;
            const dbPass = config.get<string>('DB_PASSWORD')!;
            const dbName = config.get<string>('DB_NAME')!;
            const schema = config.get<string>('DB_SCHEMA_ADMIN')!;
            const schemaAuth = config.get<string>('DB_SCHEMA_AUTH')!;
            const schemaUser = config.get<string>('DB_SCHEMA_USER')!;

            try {
                // 1️⃣ Connect to default "postgres" DB to ensure main DB exists
                const rootConnection = new DataSource({
                    type: dbType, host: dbHost, port: dbPort, username: dbUser, password: dbPass, database: 'postgres',
                });
                await rootConnection.initialize();

                const result = await rootConnection.query(`
                    SELECT 1
                    FROM pg_database
                    WHERE datname = $1;
                `, [dbName]);
                
                const logger = new Logger('DatabaseInit');
                if (result.length === 0) {
                    logger.log(`📌 Database "${dbName}" does not exist. Creating...`);
                    await rootConnection.query(`CREATE DATABASE "${dbName}";`);
                    logger.log(`✅ Database "${dbName}" created successfully.`);
                } else {
                    logger.log(`✔ Database "${dbName}" already exists.`);
                }
                await rootConnection.destroy();

                // 2️⃣ Connect to actual DB and ensure schemas
                const tempDataSource = new DataSource({
                    type: dbType, host: dbHost, port: dbPort, username: dbUser, password: dbPass, database: dbName,
                });
                await tempDataSource.initialize();
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schemaAuth}`);
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaUser}"`);
                await tempDataSource.destroy();

                return {
                    type: dbType,
                    host: dbHost,
                    port: dbPort,
                    username: dbUser,
                    password: dbPass,
                    database: dbName,
                    schema,
                    entities: [Tenant],
                    synchronize: true,
                };
            } catch (error) {
                throw new Error(`Failed to initialize database: ${error.message}`);
            }
        },
    }), TenantServiceModule,],
    providers: [
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: TransformResponseInterceptor,
        },
    ],
})
export class AppModule implements OnApplicationBootstrap, OnApplicationShutdown {
    private readonly logger = new Logger(AppModule.name);

    constructor(
        private readonly dataSource: DataSource, 
        private readonly configService: ConfigService,
        private readonly rbacService: RbacService,
        private readonly superAdminService: SuperAdminService,
        private readonly tenantInitService: TenantInitService,
        private readonly tenantConnectionService: TenantConnectionService,
    ) {
    }

    async onApplicationBootstrap() {
        try {
            if (!this.dataSource.isInitialized) {
                this.logger.error('❌ Admin DB not initialized');
                throw new Error('Database connection failed');
            }

            this.logger.log(`✅ Admin DB connected successfully to "${this.dataSource.options.database}"`);

            // Initialize in order: RBAC -> Tenant -> Super Admin
            await this.rbacService.ensureRBAC();
            await this.tenantInitService.ensureDefaultTenant();
            await this.superAdminService.ensureDefaultSuperAdmin();

            this.logger.log('✅ Application bootstrap completed successfully');
        } catch (error) {
            this.logger.error(`❌ Application bootstrap failed: ${error.message}`, error.stack);
            throw error;
        }
    }

    async onApplicationShutdown(signal?: string) {
        this.logger.log(`🔄 Application shutting down${signal ? ` (signal: ${signal})` : ''}...`);
        
        try {
            // Close all tenant connections
            if (this.tenantConnectionService) {
                await this.tenantConnectionService.closeAllConnections();
            }
        } catch (error) {
            this.logger.error(`❌ Error closing tenant connections: ${error.message}`);
        }
        
        try {
            // Close main DataSource connection
            if (this.dataSource && this.dataSource.isInitialized) {
                await this.dataSource.destroy();
                this.logger.log('✅ Main database connection closed');
            }
        } catch (error) {
            this.logger.error(`❌ Error closing main database connection: ${error.message}`);
        }
        
        this.logger.log('✅ Application shutdown completed');
    }
}
