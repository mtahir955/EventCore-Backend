import {Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Req,} from '@nestjs/common';
import {UserService} from '../services/user.service';
import {CreateUserDto} from '../dto/create-user.dto';
import {UpdateUserDto} from '../dto/update-user.dto';
import {Public} from "@app/commons/decorators/guard.decorator";

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {
    }

    // List all users for a tenant
    @Get() async findAll(@Req() req) {

        const tenantId = req.tenantId;
        return this.userService.findAll(tenantId);
    }

    // Get a single user by ID for a tenant
    @Get(':id') async findOne(@Req() req, @Param('id', new ParseUUIDPipe()) id: string, // ensures UUID
    ) {
        const tenantId = req.tenantId;
        return this.userService.findOne(tenantId, id);
    }

    @Public()
    @Get('email/:email') async findOneByEmail(@Req() req, @Param('email') email: string,) {
        const tenantId = req.tenantId;
        return this.userService.findOneByEmail(tenantId, email);
    }

    // Create a new user for a tenant
    @Post() async create(@Req() req, @Body() dto: CreateUserDto,) {
        const tenantId = req.tenantId;
        return this.userService.create(tenantId, dto);
    }

    // Update an existing user for a tenant
    @Put(':id') async update(@Req() req, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUserDto,) {
        const tenantId = req.tenantId;
        return this.userService.update(tenantId, id, dto);
    }

    // Delete a user for a tenant
    @Delete(':id') async remove(@Req() req, @Param('id', new ParseUUIDPipe()) id: string,) {
        const tenantId = req.tenantId;
        return this.userService.remove(tenantId, id);
    }
}
