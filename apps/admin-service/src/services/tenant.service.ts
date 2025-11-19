import {Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {Client} from 'pg';
import {Tenant} from '../entities/tenant.entity';
import {CreateTenantDto} from '../dto/create-tenant.dto';
import {UpdateTenantDto} from '../dto/update-tenant.dto';
import {ConfigService} from '@nestjs/config';

@Injectable()
export class TenantService {
    constructor(@InjectRepository(Tenant) private readonly tenantRepository: Repository<Tenant>, private readonly configService: ConfigService,) {
    }

    async create(createTenantDto: CreateTenantDto, createdBy?: string): Promise<Tenant> {
        const dbName = createTenantDto.dbName || `tenant_${Date.now()}`;
        const tenantName = createTenantDto.name;
        const dbUsername = `tenant_user_${tenantName}`;
        const dbPassword = `tenant_user_${tenantName}`;

        // Create actual PostgreSQL database and user
        await this.createTenantDatabase(dbName, dbUsername, dbPassword);

        // Save tenant metadata in admin DB
        const tenant = this.tenantRepository.create({
            ...createTenantDto, dbName, dbUsername, dbPassword, createdBy,
        });

        const savedTenant = await this.tenantRepository.save(tenant);
        const {dbPassword: _, ...safeTenant} = savedTenant; // hide DB password
        return safeTenant as Tenant;
    }

    findAll(): Promise<Tenant[]> {
        return this.tenantRepository.find();
    }

    async findOne(id: string): Promise<Tenant> {
        const tenant = await this.tenantRepository.findOne({where: {id}});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);
        const {dbPassword: _, ...safeTenant} = tenant;
        return safeTenant as Tenant;
    }

    async update(id: string, updateTenantDto: UpdateTenantDto, updatedBy?: string): Promise<Tenant> {
        const tenant = await this.findOne(id);
        Object.assign(tenant, updateTenantDto, {updatedBy});
        return this.tenantRepository.save(tenant);
    }

    async remove(id: string): Promise<void> {
        const tenant = await this.tenantRepository.findOne({where: {id}});
        if (!tenant) throw new NotFoundException(`Tenant ${id} not found`);

        // Drop tenant DB
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });
        await client.connect();
        await client.query(`DROP DATABASE IF EXISTS "${tenant.dbName}"`);
        await client.end();

        await this.tenantRepository.remove(tenant);
    }

    private async createTenantDatabase(dbName: string, dbUsername: string, dbPassword: string) {
        const client = new Client({
            host: this.configService.get('DB_HOST'),
            port: parseInt(<string>this.configService.get('DB_PORT')),
            user: this.configService.get('DB_USERNAME'),
            password: this.configService.get('DB_PASSWORD'),
            database: 'postgres',
        });

        await client.connect();
        await client.query(`CREATE DATABASE "${dbName}"`);
        await client.query(`CREATE USER "${dbUsername}" WITH PASSWORD '${dbPassword}'`);
        await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUsername}"`);
        await client.end();
    }
}
