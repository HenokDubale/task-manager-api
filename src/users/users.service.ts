import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PublicUser, User, UserRole } from './user.interface.js';

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
  role?: UserRole;
}

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly users: User[] = [];

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const staffEmail = this.configService.get<string>('STAFF_EMAIL');
    const staffPassword = this.configService.get<string>('STAFF_PASSWORD');
    const staffName = this.configService.get<string>('STAFF_NAME') ?? 'System Staff';

    if (!staffEmail || !staffPassword) {
      return;
    }

    const existing = this.findRawByEmail(staffEmail);
    if (existing) {
      return;
    }

    const saltRounds = Number(this.configService.get<string>('BCRYPT_SALT_ROUNDS') ?? 10);
    const passwordHash = await bcrypt.hash(staffPassword, saltRounds);

    this.create({
      email: staffEmail,
      name: staffName,
      passwordHash,
      role: 'STAFF',
    });
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  // Internal helper for AuthModule (e.g. verifying passwordHash during login)
  findRawByEmail(email: string): User | undefined {
    const normalized = this.normalizeEmail(email);
    return this.users.find((user) => user.email === normalized);
  }

  create(input: CreateUserInput): PublicUser {
    const normalizedEmail = this.normalizeEmail(input.email);

    const newUser: User = {
      id: randomUUID(),
      email: normalizedEmail,
      name: input.name.trim(),
      role: input.role ?? 'USER',
      passwordHash: input.passwordHash,
      createdAt: new Date(),
    };

    this.users.push(newUser);
    return this.toPublicUser(newUser);
  }

  findByEmail(email: string): PublicUser | undefined {
    const found = this.findRawByEmail(email);
    return found ? this.toPublicUser(found) : undefined;
  }

  findById(id: string): PublicUser | undefined {
    const found = this.users.find((user) => user.id === id);
    return found ? this.toPublicUser(found) : undefined;
  }
}
