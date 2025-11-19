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


                // -----------------------------------------
                // 1. Connect to default "postgres" DB
                // -----------------------------------------
                const rootConnection = new DataSource({
                    type: dbType,
                    host: dbHost,
                    port: dbPort,
                    username: dbUser,
                    password: dbPass,
                    database: 'postgres',
                });

                await rootConnection.initialize();

                // -----------------------------------------
                // 2. Check if main DB exists
                // -----------------------------------------
                const result = await rootConnection.query(
                    `SELECT 1 FROM pg_database WHERE datname = '${dbName}';`
                );

                if (result.length === 0) {
                    console.log(`📌 Database "${dbName}" does not exist. Creating...`);

                    await rootConnection.query(`CREATE DATABASE "${dbName}";`);
                    console.log(`✅ Database "${dbName}" created successfully.`);
                } else {
                    console.log(`✔ Database "${dbName}" already exists.`);
                }

                await rootConnection.destroy();

                // -----------------------------------------
                // 3. Now connect to the actual DB and ensure schemas
                // -----------------------------------------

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
        const email = 'owner@event-core.com';
        const schemaUser = this.configService.get<string>('DB_SCHEMA_USER')!;
        const tableName = 'users';

        const hashedPassword = await bcrypt.hash('event@core#master', 10);

        // Check if table exists
        const tableCheck = await this.dataSource.query(`
        SELECT 1 
        FROM information_schema.tables 
        WHERE table_schema = '${schemaUser}' 
        AND table_name = '${tableName}';
    `);

        // Create table if missing
        if (tableCheck.length === 0) {
            this.logger.log(`📌 Table "${schemaUser}.${tableName}" does not exist. Creating...`);

            await this.dataSource.query(`
            CREATE TABLE "${schemaUser}"."${tableName}" (
                "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                "firstName" VARCHAR(255),
                "middleName" VARCHAR(255),
                "lastName" VARCHAR(255),
                "fullName" VARCHAR(255) NOT NULL,
                "password" VARCHAR(255) NOT NULL,
                "mobileNumber" VARCHAR(50) NOT NULL UNIQUE,
                "userName" VARCHAR(100) NOT NULL UNIQUE,
                "email" VARCHAR(255) NOT NULL UNIQUE,
                "isActive" BOOLEAN DEFAULT true,
                "isDeleted" BOOLEAN DEFAULT false
            );
        `);

            this.logger.log(`✅ Table "${schemaUser}.${tableName}" created successfully`);
        } else {
            this.logger.log(`✔ Table "${schemaUser}.${tableName}" already exists`);
        }


        // Use raw query to insert if not exists
        await this.dataSource.query(`
            INSERT INTO "${schemaUser}"."${tableName}" (
                "id", "firstName", "middleName", "lastName", "fullName",
                "mobileNumber", "userName", "email", "password", "isActive", "isDeleted"
            )
            SELECT
                gen_random_uuid(), 'Event', 'Core', 'Owner', 'Event Core Owner',
                '03001234567', 'saasOwner', '${email}', '${hashedPassword}', true, false
            WHERE NOT EXISTS (
                SELECT 1 FROM "${schemaUser}"."${tableName}" WHERE email = '${email}'
            );
        `);

        this.logger.log('✅ Default super admin user ensured in master DB');
    }
}
