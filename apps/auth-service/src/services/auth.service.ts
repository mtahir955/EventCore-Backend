import {HttpException, HttpStatus, Inject, Injectable} from '@nestjs/common';
import {HttpService} from '@nestjs/axios';
import {firstValueFrom} from 'rxjs';
import {LoginDto} from '../dto/login.dto';
import {JwtService} from '@nestjs/jwt';
import {AuthToken} from '../entities/auth.token';
import {DataSource} from 'typeorm';
import {ConfigService} from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(@Inject('TENANT_CONNECTION_FACTORY') private readonly tenantConnectionFactory: (tenantId: string, schema?: string) => Promise<DataSource>, private readonly configService: ConfigService, private readonly httpService: HttpService, private readonly jwtService: JwtService,) {
    }

    async validateUser(tenantId: string, loginDto: LoginDto) {
        const {email, password} = loginDto;
        try {
            // 🔹 Call user-service
            const response = await firstValueFrom(this.httpService.get(`http://localhost:8083/users/email/${email}`, {
                headers: {
                    'X-Tenant-ID': tenantId, // ✅ send tenant in header
                },
            }),);

            const user = response.data;
            if (!user) {
                console.log("User not found")
                throw new HttpException('User not found', HttpStatus.NOT_FOUND);
            }

            // 🔹 Use bcrypt to verify password
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                console.log("Invaid password")
                throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
            }

            return user;
        }catch (error) {
            if (error instanceof HttpException) {
                // Keep original error (401, 404, etc.)
                throw error;
            }

            console.error("Unexpected error:", error);

            throw new HttpException(
                'User service error',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }

    }

    async login(user: any, tenantId: string) {
        // get tenant-specific connection
        const dataSource = await this.tenantConnectionFactory(tenantId, 'auth');
        const authTokenRepo = dataSource.getRepository(AuthToken);

        const payload = {userId: user.id, tenantId};
        const accessToken = this.jwtService.sign(payload, {expiresIn: '1h'});

        const tokenRecord = authTokenRepo.create({
            userId: user.id,
            token: accessToken,
            isActive: true,
            isExpired: false,
            isRevoked: false,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        });

        await authTokenRepo.save(tokenRecord);

        user.password = undefined; // remove password before returning
        return {access_token: accessToken, user};
    }

}
