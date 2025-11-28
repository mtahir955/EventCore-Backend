import {Injectable, Logger} from '@nestjs/common';
import {DataSource, DataSourceOptions} from 'typeorm';
import {Tenant} from "../entities/tenant.entity";


@Injectable()
export class TenantConnectionService {
    private readonly logger = new Logger(TenantConnectionService.name);
    private connections: Map<string, DataSource> = new Map();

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
            host: 'localhost',
            port: 5432,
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

    /**
     * Close all tenant connections gracefully
     * Should be called during application shutdown
     */
    async closeAllConnections(): Promise<void> {
        this.logger.log('🔄 Closing all tenant database connections...');
        let closedCount = 0;
        
        for (const [dbName, connection] of this.connections.entries()) {
            try {
                if (connection && connection.isInitialized) {
                    await connection.destroy();
                    closedCount++;
                    this.logger.log(`✅ Closed tenant connection: ${dbName}`);
                }
            } catch (error: any) {
                this.logger.error(`❌ Error closing tenant connection ${dbName}: ${error.message}`, error.stack);
            }
        }
        
        this.connections.clear();
        this.logger.log(`✅ Closed ${closedCount} tenant connection(s)`);
    }
}
