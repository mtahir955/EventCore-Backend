import { Module, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Tenant, TenantStatus } from './entities/tenant.entity';
import { TenantServiceModule } from './tenant-service.module';
import * as bcrypt from 'bcrypt';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => {
                const dbType = config.get<'postgres'>('DB_TYPE')!;
                const dbHost = config.get<string>('DB_HOST')!;
                const dbPort = parseInt(config.get<string>('DB_PORT')!, 10);
                const dbUser = config.get<string>('DB_USERNAME')!;
                const dbPass = config.get<string>('DB_PASSWORD')!;
                const dbName = config.get<string>('DB_NAME')!;
                const schema = config.get<string>('DB_SCHEMA_ADMIN')!;
                const schemaAuth = config.get<string>('DB_SCHEMA_AUTH')!;
                const schemaUser = config.get<string>('DB_SCHEMA_USER')!;

                // Temporary connection to ensure schemas exist
                const tempDataSource = new DataSource({
                    type: dbType,
                    host: dbHost,
                    port: dbPort,
                    username: dbUser,
                    password: dbPass,
                    database: dbName,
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
            },
        }),
        TenantServiceModule,
    ],
})
export class AppModule implements OnApplicationBootstrap {
    private readonly logger = new Logger(AppModule.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) {}

    async onApplicationBootstrap() {
        if (!this.dataSource.isInitialized) {
            this.logger.error('❌ Admin DB not initialized');
            return;
        }

        this.logger.log(`✅ Admin DB connected successfully to "${this.dataSource.options.database}"`);

        await this.ensureDefaultTenant();
        await this.ensureDefaultSuperUser();
    }

    private async ensureDefaultTenant() {
        const tenantRepository = this.dataSource.getRepository(Tenant);
        const defaultDbName = 'eventra_main';
        const existingTenant = await tenantRepository.findOne({ where: { dbName: defaultDbName } });

        if (!existingTenant) {
            const tenant = tenantRepository.create({
                name: 'Super Admin',
                subDomain: 'admin',
                dbName: defaultDbName,
                dbUsername: 'postgres',
                dbPassword: 'abcd1234',
                schemas: 'admin,users,auth',
                status: TenantStatus.ACTIVE,
                createdBy: 'system',
            });

            await tenantRepository.save(tenant);
            this.logger.log(`✅ Default tenant created: ${tenant.dbName}`);
        }
    }

    private async ensureDefaultSuperUser() {
        const email = 'super@event-core.com';
        const schemaUser = this.configService.get<string>('DB_SCHEMA_USER')!;
        const tableName = 'users';

        const hashedPassword = await bcrypt.hash('event@core#master', 10);

        // Use raw query to insert if not exists
        await this.dataSource.query(`
            INSERT INTO "${schemaUser}"."${tableName}" (
                "id", "firstName", "middleName", "lastName", "fullName",
                "mobileNumber", "userName", "email", "password", "isActive", "isDeleted"
            )
            SELECT
                gen_random_uuid(), 'Muhammad', 'M', 'Mansoor', 'Muhammad M Mansoor',
                '03001234567', 'mansoor123', '${email}', '${hashedPassword}', true, false
            WHERE NOT EXISTS (
                SELECT 1 FROM "${schemaUser}"."${tableName}" WHERE email = '${email}'
            );
        `);

        this.logger.log('✅ Default super admin ensured in master DB');
    }
}
