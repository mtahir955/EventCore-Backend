import {AuthService} from '../services/auth.service';
import {LoginDto} from '../dto/login.dto';
import {Body, Controller, Post, Req} from '@nestjs/common';
import {Public} from "@app/commons/decorators/guard.decorator";


@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    @Public()
    @Post('login') async login(@Req() req, @Body() loginDto: LoginDto) {
        const tenantId = req.tenantId;
        const user = await this.authService.validateUser(tenantId, loginDto);
        return this.authService.login(user,tenantId);
    }

}
