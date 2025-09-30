import { LoginDto } from '@app/commons/dto/login.dto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';



@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  // TODO: replace with actual call to User Service
  private async getUserByEmail(email: string) {
    // For now, dummy admin user
    return {
      id: '1',
      email: 'admin@example.com',
      password: await bcrypt.hash('1234', 10),
      role: 'ADMIN',
    };
  }

  async validateUser(loginDto: LoginDto) {
    const user = await this.getUserByEmail(loginDto.email);
    if (!user) throw new UnauthorizedException('User not found');

    const isValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    return { id: user.id, email: user.email, role: user.role };
  }

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
