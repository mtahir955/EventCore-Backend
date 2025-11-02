import {Inject, Injectable} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {User} from '../entities/user.entity';
import {CreateUserDto} from '../dto/create-user.dto';
import {UpdateUserDto} from '../dto/update-user.dto';
import {ConfigService} from "@nestjs/config";

@Injectable()
export class UserService {
    constructor(@Inject('TENANT_CONNECTION_FACTORY') private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>, private readonly configService: ConfigService,) {
    }

    // Get all users for a tenant
    async findAll(tenantId: string) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const users = await repo.find();

        // 🔹 Mask password for all users
        return users.map(u => ({
            ...u,
            password: '****',
        }));
    }

    // Get a single user by ID
    async findOne(tenantId: string, id: string) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const user = await repo.findOne({where: {id}});
        if (!user) throw new Error(`User ${id} not found`);
        user.password = "****"; // Hide password
        return user;
    }

    // Create a new user
    async create(tenantId: string, data: CreateUserDto) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const user = repo.create(data);
        repo.save(user);
        user.password = "****";
        return user;
    }

    // Update an existing user
    async update(tenantId: string, id: string, data: UpdateUserDto) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const user = await repo.findOne({where: {id}});
        if (!user) throw new Error(`User ${id} not found`);

        repo.merge(user, data);
         repo.save(user);
        user.password = "****";
        return user;
    }

    // Delete a user
    async remove(tenantId: string, id: string) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const user = await repo.findOne({where: {id}});
        if (!user) throw new Error(`User ${id} not found`);

        return repo.remove(user);
    }

    async findOneByEmail(tenantId: string, email: string) {
        const conn = await this.tenantConnectionFactory(tenantId, 'user');
        const repo = conn.getRepository(User);

        const user = await repo.findOne({where: {email}});
        if (!user) throw new Error(`User ${email} not found`);
        return user;
    }
}
