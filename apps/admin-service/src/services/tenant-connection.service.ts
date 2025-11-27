import {Injectable} from '@nestjs/common';
import {DataSource, DataSourceOptions} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import {Tenant} from "../entities/tenant.entity";


@Injectable()
export class TenantConnectionService {
    private connections: Map<string, DataSource> = new Map();

    constructor(private readonly configService: ConfigService) {}

    /**
     * Get a TypeORM DataSource for a specific tenant.
     * Caches connections in memory to avoid reinitializing.
     */
    async getTenantConnection(tenant: Tenant): Promise<DataSource> {
        if (this.connections.has(tenant.dbName)) {
            const existing = this.connections.get(tenant.dbName)!;
            if (!existing.isInitialized) await existing.initialize();
            return existing;
        }

        const options: DataSourceOptions = {
            type: 'postgres',
            host: this.configService.get<string>('DB_HOST') || 'localhost',
            port: parseInt(this.configService.get<string>('DB_PORT') || '5433', 10),
            username: tenant.dbUsername,
            password: tenant.dbPassword,
            database: tenant.dbName,
            schema: 'public', // default schema per tenant; can be dynamic per service
            entities: [__dirname + '/../**/*.entity{.ts,.js}'],
            synchronize: true, // enable for dev; disable in prod
        };

        const dataSource = new DataSource(options);
        await dataSource.initialize();
        this.connections.set(tenant.dbName, dataSource);

        return dataSource;
    }

    /**
     * Optional helper: drop connection from cache
     */
    removeTenantConnection(dbName: string) {
        const conn = this.connections.get(dbName);
        if (conn && conn.isInitialized) {
            conn.destroy();
        }
        this.connections.delete(dbName);
    }
}
