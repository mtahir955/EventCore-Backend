import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Tenant } from './src/tenant/tenant';
import { TenantModule } from './src/tenant/tenant.module';

@Module({
  imports: [
    // Load .env globally
    ConfigModule.forRoot({ isGlobal: true }),

    // TypeORM async config
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const dbType = config.get<'postgres'>('DB_TYPE') || 'postgres';
        const dbHost = config.get<string>('DB_HOST') || 'localhost';
        const dbPort = parseInt(config.get<string>('DB_PORT') || '5432', 10);
        const dbUser = config.get<string>('DB_USERNAME') || 'postgres';
        const dbPass = config.get<string>('DB_PASSWORD') || '';
        const dbName = config.get<string>('DB_NAME') || 'eventra_main';
        const schema = config.get<string>('DB_SCHEMA_ADMIN') || 'admin';

        // Temporary connection to ensure schema exists
        const tempDataSource = new DataSource({
          type: dbType,
          host: dbHost,
          port: dbPort,
          username: dbUser,
          password: dbPass,
          database: dbName,
        });

        await tempDataSource.initialize();
        console.log(`✅ Temporary connection established to ensure schema`);

        await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
        console.log(`✅ Schema "${schema}" ensured`);

        await tempDataSource.destroy();
        console.log(`✅ Temporary connection closed`);

        // Return main TypeORM config
        return {
          type: dbType,
          host: dbHost,
          port: dbPort,
          username: dbUser,
          password: dbPass,
          database: dbName,
          schema,
          entities: [Tenant],
          synchronize: true, // only for dev
        };
      },
    }),

    TenantModule,
  ],
})
export class AppModule implements OnApplicationBootstrap {
  constructor(private dataSource: DataSource) {}

  async onApplicationBootstrap() {
    if (this.dataSource.isInitialized) {
      console.log(`✅ Database connected successfully to "${this.dataSource.options.database}"`);
    } else {
      console.error('❌ Database not initialized');
    }
  }
}
