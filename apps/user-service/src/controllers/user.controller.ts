import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    ParseUUIDPipe,
} from '@nestjs/common';
import { UserService } from '../services/user.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}

    // List all users for a tenant
    @Get(':tenantId')
    async findAll(@Param('tenantId') tenantId: string) {
        return this.userService.findAll(tenantId);
    }

    // Get a single user by ID for a tenant
    @Get(':tenantId/:id')
    async findOne(
        @Param('tenantId') tenantId: string,
        @Param('id', new ParseUUIDPipe()) id: string, // ensures UUID
    ) {
        return this.userService.findOne(tenantId, id);
    }

    // Create a new user for a tenant
    @Post(':tenantId')
    async create(
        @Param('tenantId') tenantId: string,
        @Body() dto: CreateUserDto,
    ) {
        return this.userService.create(tenantId, dto);
    }

    // Update an existing user for a tenant
    @Put(':tenantId/:id')
    async update(
        @Param('tenantId') tenantId: string,
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() dto: UpdateUserDto,
    ) {
        return this.userService.update(tenantId, id, dto);
    }

    // Delete a user for a tenant
    @Delete(':tenantId/:id')
    async remove(
        @Param('tenantId') tenantId: string,
        @Param('id', new ParseUUIDPipe()) id: string,
    ) {
        return this.userService.remove(tenantId, id);
    }
}
