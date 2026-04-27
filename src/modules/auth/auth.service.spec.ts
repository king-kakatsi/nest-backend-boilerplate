import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { OAuthProvider, UserRole } from '../users/schemas/user.schema';

const mockObjectId = new Types.ObjectId();

const mockUser: any = {
  _id: mockObjectId,
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  password: '$2b$12$hashedpassword',
  roles: [UserRole.USER],
  isActive: true,
  provider: OAuthProvider.LOCAL,
};

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;
  let mailService: jest.Mocked<MailService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            setRefreshToken: jest.fn(),
            setEmailVerificationToken: jest.fn(),
            findByEmailVerificationToken: jest.fn(),
            markEmailVerified: jest.fn(),
            clearEmailVerificationToken: jest.fn(),
            setPasswordResetToken: jest.fn(),
            findByPasswordResetToken: jest.fn(),
            updatePassword: jest.fn(),
            clearPasswordResetToken: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn() },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const cfg: Record<string, unknown> = {
                'jwt.accessSecret': 'access-secret',
                'jwt.accessExpiresIn': '15m',
                'jwt.refreshSecret': 'refresh-secret',
                'jwt.refreshExpiresIn': '7d',
                'app.prefix': 'api',
                'app.version': 'v1',
                'app.url': 'http://localhost:3000',
                'app.clientUrl': 'http://localhost:5173',
              };
              return cfg[key];
            }),
          },
        },
        {
          provide: MailService,
          useValue: {
            sendWelcome: jest.fn(),
            sendPasswordReset: jest.fn().mockResolvedValue({ success: true, provider: 'resend' }),
            sendEmailVerification: jest
              .fn()
              .mockResolvedValue({ success: true, provider: 'resend' }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
    mailService = module.get(MailService);
  });

  afterEach(() => jest.clearAllMocks());

  // ── register ────────────────────────────────────────────────────────────────

  describe('register', () => {
    const dto = {
      email: 'test@example.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    it('creates a user and returns user + tokens', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockResolvedValue(mockUser);
      usersService.setRefreshToken.mockResolvedValue(undefined);
      usersService.setEmailVerificationToken.mockResolvedValue(undefined);
      jwtService.signAsync.mockResolvedValue('mock_token');

      const result = await service.register(dto);

      expect(result.user).toBe(mockUser);
      expect(result.tokens.accessToken).toBe('mock_token');
      expect(result.tokens.refreshToken).toBe('mock_token');
      expect(usersService.create).toHaveBeenCalled();
      expect(usersService.setRefreshToken).toHaveBeenCalledWith(
        mockObjectId.toString(),
        'mock_token',
      );
    });

    it('throws ConflictException when email already taken', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  // ── login ────────────────────────────────────────────────────────────────────

  describe('login', () => {
    const dto = { email: 'test@example.com', password: 'Password123!' };

    it('returns user + tokens on valid credentials', async () => {
      const hash = await bcrypt.hash('Password123!', 12);
      const userWithPassword = { ...mockUser, password: hash };

      usersService.findByEmail.mockResolvedValue(userWithPassword);
      jwtService.signAsync.mockResolvedValue('mock_token');
      usersService.setRefreshToken.mockResolvedValue(undefined);

      const result = await service.login(dto);

      expect(result.user).toBe(userWithPassword);
      expect(result.tokens.accessToken).toBe('mock_token');
    });

    it('throws UnauthorizedException for unknown email', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for wrong password', async () => {
      usersService.findByEmail.mockResolvedValue({ ...mockUser, password: '$2b$12$wronghash' });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for disabled account', async () => {
      const hash = await bcrypt.hash('Password123!', 12);
      usersService.findByEmail.mockResolvedValue({
        ...mockUser,
        password: hash,
        isActive: false,
      });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ── logout ───────────────────────────────────────────────────────────────────

  describe('logout', () => {
    it('clears the refresh token', async () => {
      usersService.setRefreshToken.mockResolvedValue(undefined);

      await service.logout(mockObjectId.toString());

      expect(usersService.setRefreshToken).toHaveBeenCalledWith(mockObjectId.toString(), null);
    });
  });

  // ── refresh ──────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('generates new tokens and updates refresh token', async () => {
      jwtService.signAsync.mockResolvedValue('new_token');
      usersService.setRefreshToken.mockResolvedValue(undefined);

      const tokens = await service.refresh(mockUser);

      expect(tokens.accessToken).toBe('new_token');
      expect(usersService.setRefreshToken).toHaveBeenCalledWith(
        mockObjectId.toString(),
        'new_token',
      );
    });
  });

  // ── verifyEmail ──────────────────────────────────────────────────────────────

  describe('verifyEmail', () => {
    it('verifies email successfully', async () => {
      const futureDate = new Date(Date.now() + 60_000);
      usersService.findByEmailVerificationToken.mockResolvedValue({
        ...mockUser,
        emailVerificationExpiry: futureDate,
      });
      usersService.markEmailVerified.mockResolvedValue(undefined);
      usersService.clearEmailVerificationToken.mockResolvedValue(undefined);

      const result = await service.verifyEmail('valid_token');

      expect(result.message).toBe('Email verified successfully');
    });

    it('throws BadRequestException for invalid token', async () => {
      usersService.findByEmailVerificationToken.mockResolvedValue(null);

      await expect(service.verifyEmail('bad_token')).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for expired token', async () => {
      usersService.findByEmailVerificationToken.mockResolvedValue({
        ...mockUser,
        emailVerificationExpiry: new Date(Date.now() - 1000),
      });

      await expect(service.verifyEmail('expired_token')).rejects.toThrow(BadRequestException);
    });
  });

  // ── forgotPassword ───────────────────────────────────────────────────────────

  describe('forgotPassword', () => {
    it('sends reset email and returns generic message', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser);
      usersService.setPasswordResetToken.mockResolvedValue(undefined);

      const result = await service.forgotPassword('test@example.com');

      expect(result.message).toContain('reset link');
      expect(mailService.sendPasswordReset).toHaveBeenCalled();
    });

    it('returns same message even if email not found (prevents enumeration)', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      const result = await service.forgotPassword('unknown@example.com');

      expect(result.message).toContain('reset link');
      expect(mailService.sendPasswordReset).not.toHaveBeenCalled();
    });
  });

  // ── resetPassword ─────────────────────────────────────────────────────────────

  describe('resetPassword', () => {
    it('resets password and invalidates sessions', async () => {
      const futureDate = new Date(Date.now() + 60_000);
      usersService.findByPasswordResetToken.mockResolvedValue({
        ...mockUser,
        passwordResetExpiry: futureDate,
      });
      usersService.updatePassword.mockResolvedValue(undefined);
      usersService.clearPasswordResetToken.mockResolvedValue(undefined);
      usersService.setRefreshToken.mockResolvedValue(undefined);

      const result = await service.resetPassword('valid_token', 'NewPassword123!');

      expect(result.message).toBe('Password reset successfully');
      expect(usersService.setRefreshToken).toHaveBeenCalledWith(mockObjectId.toString(), null);
    });

    it('throws BadRequestException for invalid token', async () => {
      usersService.findByPasswordResetToken.mockResolvedValue(null);

      await expect(service.resetPassword('bad', 'NewPassword123!')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws BadRequestException for expired token', async () => {
      usersService.findByPasswordResetToken.mockResolvedValue({
        ...mockUser,
        passwordResetExpiry: new Date(Date.now() - 1000),
      });

      await expect(service.resetPassword('expired', 'NewPassword123!')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
