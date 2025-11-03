import {DataSource, DataSourceOptions} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import {User} from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

const tenantConnections = new Map<string, DataSource>();
let masterConnection: DataSource | null = null;

export const createTenantConnection = (configService: ConfigService) => {
    return async (tenantId: string, schema: string = 'admin'): Promise<DataSource> => {
        const cacheKey = `${tenantId}-${schema}`;
        if (tenantConnections.has(cacheKey)) {
            const existing = tenantConnections.get(cacheKey)!;
            if (!existing.isInitialized) await existing.initialize();
            return existing;
        }

        const tenantInfo = await getTenantInfoFromMasterDB(tenantId, configService);
        if (!tenantInfo) throw new Error(`Tenant ${tenantId} not found`);

        const options: DataSourceOptions = {
            type: 'postgres',
            host: configService.get<string>('DB_HOST', {infer: true})!,
            port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
            username: tenantInfo.db_username,
            password: tenantInfo.db_password,
            database: tenantInfo.db_name,
            schema,
            entities: [User],
            synchronize: true, // disable in production
        };

        const dataSource = new DataSource(options);
        await dataSource.initialize();

        const userSchema = configService.get<string>('DB_SCHEMA_USER')!;
        await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${userSchema}"`);

        tenantConnections.set(cacheKey, dataSource);
        return dataSource;
    };
};

interface TenantInfo {
    db_name: string;
    db_username: string;
    db_password: string;
    schemas: Record<'user' | 'auth' | 'admin', string>;
}

async function getMasterConnection(configService: ConfigService): Promise<DataSource> {
    if (masterConnection && masterConnection.isInitialized) return masterConnection;

    const options: DataSourceOptions = {
        type: configService.get<string>('DB_TYPE', {infer: true})! as any,
        host: configService.get<string>('DB_HOST', {infer: true})!,
        port: parseInt(configService.get<string>('DB_PORT', {infer: true})!),
        username: configService.get<string>('DB_USERNAME', {infer: true})!,
        password: configService.get<string>('DB_PASSWORD', {infer: true})!,
        database: configService.get<string>('DB_NAME', {infer: true})!,
        schema: configService.get<string>('DB_SCHEMA_ADMIN', {infer: true})!,
        entities: [],
    };

    masterConnection = new DataSource(options);
    await masterConnection.initialize();
    return masterConnection;
}

async function getTenantInfoFromMasterDB(tenantId: string, configService: ConfigService,): Promise<TenantInfo | null> {
    const masterConn = await getMasterConnection(configService);

    const result = await masterConn.query(`SELECT db_name, db_username, db_password, schemas
                                           FROM admin.tenants
                                           WHERE id = $1`, [tenantId],);

    if (result.length === 0) return null;

    const tenant = result[0];
    return {
        db_name: tenant.db_name,
        db_username: tenant.db_username,
        db_password: tenant.db_password,
        schemas: tenant.schemas,
    };
}