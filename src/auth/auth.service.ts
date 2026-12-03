import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { MailService } from '../mail/mail.service.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const SALT_ROUNDS = 12;

@Injectable()
export class AuthService {
  // Used so a login for an unknown email takes as long as one for a known email.
  private readonly dummyHash = bcrypt.hashSync('not-a-real-password', SALT_ROUNDS);

  constructor(
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    // No await between this check and create(), so two requests can't both pass it.
    if (this.usersService.findByEmail(dto.email)) {
      throw new ConflictException('Email is already registered');
    }

    // The role is always USER. Public registration can never create STAFF.
    const user = this.usersService.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: 'USER',
    });

    // Fire and forget: a mail failure must never fail the registration.
    void this.mailService
      .sendWelcomeEmail(user.email, user.name)
      .catch(() => undefined);

    return user;
  }

  async login(dto: LoginDto) {
    const user = this.usersService.findRawByEmail(dto.email);

    // Compare against a dummy hash when the user doesn't exist.
    const valid = await bcrypt.compare(
      dto.password,
      user ? user.passwordHash : this.dummyHash,
    );

    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: await this.jwtService.signAsync(payload) };
  }
}