import { Injectable } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { Tenant } from './tenant';

@Injectable()
export class TenantConnectionService {
  private connections: Map<string, DataSource> = new Map();
async getTenantConnection(tenant: Tenant): Promise<DataSource> {
  const existing = this.connections.get(tenant.dbName);
  if (existing) {
    return existing; // TypeScript knows this is not undefined
  }

  const options: DataSourceOptions = {
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: tenant.dbUsername,
    password: tenant.dbPassword,
    database: tenant.dbName,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: true,
  };

  const dataSource = new DataSource(options);
  await dataSource.initialize();
  this.connections.set(tenant.dbName, dataSource);

  return dataSource;
}

}
