import {Module, OnApplicationBootstrap} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {DataSource} from 'typeorm';
import {ConfigModule, ConfigService} from '@nestjs/config';
import {Tenant} from './entities/tenant.entity';
import {TenantServiceModule} from "./tenant-service.module";

@Module({
    imports: [ConfigModule.forRoot({isGlobal: true}), // Load .env globally
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule], inject: [ConfigService], useFactory: async (config: ConfigService) => {
                const dbType = config.get<'postgres'>('DB_TYPE')!;
                const dbHost = config.get<string>('DB_HOST')!;
                const dbPort = parseInt(config.get<string>('DB_PORT')!, 10);
                const dbUser = config.get<string>('DB_USERNAME')!;
                const dbPass = config.get<string>('DB_PASSWORD')!;
                const dbName = config.get<string>('DB_NAME')!;
                const schema = config.get<string>('DB_SCHEMA_ADMIN')!;
                const schema1 = config.get<string>('DB_SCHEMA_AUTH')!;
                const schema2 = config.get<string>('DB_SCHEMA_USER')!;

                // Temporary connection to ensure admin schema exists
                const tempDataSource = new DataSource({
                    type: dbType, host: dbHost, port: dbPort, username: dbUser, password: dbPass, database: dbName,
                });
                await tempDataSource.initialize();
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema1}`);
                await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schema2}"`);

                await tempDataSource.destroy();

                // Main TypeORM config
                return {
                    type: dbType,
                    host: dbHost,
                    port: dbPort,
                    username: dbUser,
                    password: dbPass,
                    database: dbName,
                    schema,
                    entities: [Tenant],
                    synchronize: true, // dev only
                };
            },
        }), TenantServiceModule, // Import tenant module
    ],
})
export class AppModule implements OnApplicationBootstrap {
    constructor(private dataSource: DataSource) {
    }

    async onApplicationBootstrap() {
        if (this.dataSource.isInitialized) {
            console.log(`✅ Admin DB connected successfully to "${this.dataSource.options.database}"`);
        } else {
            console.error('❌ Admin DB not initialized');
        }
    }
}
