import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findFirst: jest.fn(),
    },
  } as any;

  const mockJwt = {
    sign: jest.fn(() => 'signed-jwt-token'),
  } as unknown as JwtService;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockPrisma, mockJwt);
  });

  it('registers a student with hashed password and returns JWT token', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockImplementation(async ({ data }: any) => ({
      id: 'stu_1',
      email: data.email,
      name: data.name,
      role: Role.STUDENT,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
      studentProfile: { targetCourse: 'CA' },
    }));

    const res = await service.register({
      name: 'Aarav Sharma',
      email: 'Aarav@Example.com',
      password: 'Password123',
      targetCourse: 'CA',
    });

    expect(res.accessToken).toBe('signed-jwt-token');
    expect(res.user.email).toBe('aarav@example.com');
    expect((res.user as any).passwordHash).toBeUndefined();
    const createCall = mockPrisma.user.create.mock.calls[0][0];
    expect(await bcrypt.compare('Password123', createCall.data.passwordHash)).toBe(true);
  });

  it('throws ConflictException when registering duplicate email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });
    await expect(
      service.register({ name: 'Test', email: 'dup@example.com', password: 'Password123' }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects invalid password during login', async () => {
    const hash = await bcrypt.hash('CorrectPass1', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu_1',
      email: 'stu@example.com',
      name: 'Student',
      role: Role.STUDENT,
      passwordHash: hash,
      createdAt: new Date(),
    });

    await expect(
      service.login({ email: 'stu@example.com', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
