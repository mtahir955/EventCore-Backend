import {AuthService} from '../services/auth.service';
import {LoginDto} from '../dto/login.dto';
import {Body, Controller, HttpException, HttpStatus, Post, Req} from '@nestjs/common';
import {Public} from "@app/commons/decorators/guard.decorator";


@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    // @Public() @Post('login') async login(@Req() req, @Body() loginDto: LoginDto) {
    //     const tenantId = req.tenantId;
    //     const user = await this.authService.validateUser(tenantId, loginDto);
    //     return this.authService.login(user, tenantId);
    // }

    @Public()
    @Post('login')
    async login(@Req() req, @Body() loginDto: LoginDto) {
        const tenantId = req.tenantId;

        try {
            const user = await this.authService.validateUser(tenantId, loginDto);
            return await this.authService.login(user, tenantId);

        } catch (error) {

            // Pass-through if error is HttpException
            if (error instanceof HttpException) {
                throw error;
            }

            // Otherwise return 500
            throw new HttpException(
                'Login failed',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

}
