import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AuthService } from './src/auth/auth.service';
import { AuthController } from './src/auth/auth.controller';
import { AuthToken } from './src/auth/auth.token';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    // Load .env globally
    ConfigModule.forRoot({ isGlobal: true }),

    // JWT Module
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') || '1h' },
      }),
    }),

    // TypeORM with dynamic schema creation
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
        const schema = config.get<string>('DB_SCHEMA_AUTH') || 'auth';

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
        console.log('✅ Temporary DB connection established');

        await tempDataSource.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
        console.log(`✅ Schema "${schema}" ensured`);

        await tempDataSource.destroy();
        console.log('✅ Temporary DB connection closed');

        // Return TypeORM configuration
        return {
          type: dbType,
          host: dbHost,
          port: dbPort,
          username: dbUser,
          password: dbPass,
          database: dbName,
          schema,
          entities: [AuthToken],
          synchronize: true, // only for dev
        };
      },
    }),

    TypeOrmModule.forFeature([AuthToken]),
  ],
  controllers: [AuthController],
  providers: [AuthService],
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
