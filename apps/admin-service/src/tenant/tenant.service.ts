import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from 'pg'; // PostgreSQL client
import { Tenant } from './tenant';
import { CreateTenantDto } from './create-tenant.dto';
import { UpdateTenantDto } from './update-tenant.dto';


@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  // Helper: create a database for the tenant
  private async createTenantDatabase(dbName: string, dbUsername: string, dbPassword: string) {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'postgres', // main DB superuser
      password: 'abcd1234',
      database: 'postgres', // connect to default db to run CREATE DATABASE
    });

    await client.connect();

    // Create the database
    await client.query(`CREATE DATABASE "${dbName}"`);

    // Optional: create user and grant privileges
    await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD '${dbPassword}'`);
    await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUsername}"`);

    await client.end();
  }

  async create(createTenantDto: CreateTenantDto): Promise<Tenant> {
    const dbName = createTenantDto.dbName || `tenant_${Date.now()}`;
    const dbUsername = 'postgres';
    const dbPassword = 'abcd1234';
    const dbUrl = `postgres://localhost:5432/${dbName}`;
    const subDomain = createTenantDto.subDomain || `tenant-${Date.now()}`;

    // 1️⃣ Create actual database and user
    await this.createTenantDatabase(dbName, dbUsername, dbPassword);

    // 2️⃣ Save tenant in central DB
    const tenant = this.tenantRepository.create({
      ...createTenantDto,
      dbName,
      dbUsername,
      dbPassword,
      dbUrl,
      subDomain,
    });

    return this.tenantRepository.save(tenant);
  }

  findAll(): Promise<Tenant[]> {
    return this.tenantRepository.find();
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) throw new NotFoundException(`Tenant with ID ${id} not found`);
    return tenant;
  }

  async update(id: string, updateTenantDto: UpdateTenantDto): Promise<Tenant> {
    const tenant = await this.findOne(id);
    Object.assign(tenant, updateTenantDto);
    return this.tenantRepository.save(tenant);
  }

  async remove(id: string): Promise<void> {
    const tenant = await this.findOne(id);

    // Optional: drop tenant database
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: 'abcd1234',
      database: 'postgres',
    });
    await client.connect();
    await client.query(`DROP DATABASE IF EXISTS "${tenant.dbName}"`);
    await client.end();

    await this.tenantRepository.remove(tenant);
  }
}
