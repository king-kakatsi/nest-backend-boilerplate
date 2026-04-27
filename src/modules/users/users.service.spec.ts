import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { UsersService } from './users.service';
import { User, UserDocument, UserRole, OAuthProvider } from './schemas/user.schema';

const mockObjectId = new Types.ObjectId();
const mockId = mockObjectId.toHexString();

const mockUser: Partial<UserDocument> = {
  _id: mockObjectId,
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  roles: [UserRole.USER],
  isActive: true,
  provider: OAuthProvider.LOCAL,
};

function makeChain(value: Partial<UserDocument> | null) {
  const p = Promise.resolve(value);
  const chain: any = {
    select: jest.fn(() => p),
    exec: jest.fn(() => p),
    skip: jest.fn(() => chain),
    limit: jest.fn(() => chain),
    sort: jest.fn(() => chain),
    getFilter: jest.fn(() => ({})),
    then: p.then.bind(p),
    catch: p.catch.bind(p),
    finally: p.finally.bind(p),
  };
  return chain;
}

const createMockModel = (user: Partial<UserDocument> | null = mockUser) => {
  function MockModel(data: Partial<User>) {
    return {
      ...data,
      _id: mockObjectId,
      save: jest.fn().mockResolvedValue({ ...data, _id: mockObjectId }),
    };
  }

  MockModel.findById = jest.fn(() => makeChain(user));
  MockModel.findOne = jest.fn(() => makeChain(user));
  MockModel.find = jest.fn(() => makeChain(user));
  MockModel.findByIdAndUpdate = jest.fn().mockResolvedValue(user);
  MockModel.countDocuments = jest.fn().mockResolvedValue(1);

  return { MockModel };
};

describe('UsersService', () => {
  let service: UsersService;
  let mockModel: ReturnType<typeof createMockModel>['MockModel'];

  beforeEach(async () => {
    const { MockModel } = createMockModel();
    mockModel = MockModel;

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: getModelToken(User.name), useValue: MockModel }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => jest.clearAllMocks());

  // ── findById ─────────────────────────────────────────────────────────────────

  describe('findById', () => {
    it('returns the user when found', async () => {
      const user = await service.findById(mockId);

      expect(user).toBe(mockUser);
      expect(mockModel.findById).toHaveBeenCalledWith(mockId);
    });

    it('throws NotFoundException for invalid ObjectId', async () => {
      await expect(service.findById('not-an-id')).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockModel.findById.mockImplementation(() => makeChain(null));

      await expect(service.findById(mockId)).rejects.toThrow(NotFoundException);
    });
  });

  // ── findByEmail ───────────────────────────────────────────────────────────────

  describe('findByEmail', () => {
    it('returns user by email', async () => {
      const user = await service.findByEmail('test@example.com');

      expect(user).toBe(mockUser);
    });

    it('returns null when email not found', async () => {
      mockModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findByEmail('unknown@example.com');

      expect(result).toBeNull();
    });

    it('selects password fields when withPassword is true', async () => {
      const selectMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);
      mockModel.findOne.mockReturnValue({ select: selectMock, exec: execMock });

      await service.findByEmail('test@example.com', true);

      expect(selectMock).toHaveBeenCalledWith('+password +refreshTokenHash');
    });
  });

  // ── create ────────────────────────────────────────────────────────────────────

  describe('create', () => {
    it('creates and saves a new user', async () => {
      mockModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      });

      const data = { email: 'new@example.com', firstName: 'Jane' };
      const result = await service.create(data);

      expect(result).toBeDefined();
      expect(result._id).toBe(mockObjectId);
    });

    it('throws ConflictException when email already exists', async () => {
      mockModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      await expect(service.create({ email: 'test@example.com' })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  // ── update ────────────────────────────────────────────────────────────────────

  describe('update', () => {
    it('updates and returns the user', async () => {
      mockModel.findByIdAndUpdate.mockResolvedValue({ ...mockUser, firstName: 'Jane' });

      const result = await service.update(mockId, { firstName: 'Jane' });

      expect(result.firstName).toBe('Jane');
    });

    it('throws NotFoundException when user not found', async () => {
      mockModel.findByIdAndUpdate.mockResolvedValue(null);

      await expect(service.update(mockId, { firstName: 'Jane' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ── softDelete ────────────────────────────────────────────────────────────────

  describe('softDelete', () => {
    it('sets isActive to false', async () => {
      await service.softDelete(mockId);

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(mockId, { isActive: false });
    });
  });

  // ── markEmailVerified ──────────────────────────────────────────────────────────

  describe('markEmailVerified', () => {
    it('sets emailVerifiedAt to now', async () => {
      await service.markEmailVerified(mockId);

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockId,
        expect.objectContaining({ emailVerifiedAt: expect.any(Date) }),
      );
    });
  });

  // ── setRefreshToken ───────────────────────────────────────────────────────────

  describe('setRefreshToken', () => {
    it('stores a hashed refresh token', async () => {
      await service.setRefreshToken(mockId, 'raw_token');

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockId,
        expect.objectContaining({ refreshTokenHash: expect.any(String) }),
      );
    });

    it('stores null to invalidate the refresh token', async () => {
      await service.setRefreshToken(mockId, null);

      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(mockId, {
        refreshTokenHash: null,
      });
    });
  });

  // ── validateRefreshToken ──────────────────────────────────────────────────────

  describe('validateRefreshToken', () => {
    it('returns false when user has no stored hash', async () => {
      mockModel.findById.mockImplementation(() => makeChain({ refreshTokenHash: null }));

      const result = await service.validateRefreshToken(mockId, 'any_token');

      expect(result).toBe(false);
    });

    it('returns true for a valid token', async () => {
      const hash = await bcrypt.hash('valid_token', 10);
      mockModel.findById.mockImplementation(() => makeChain({ refreshTokenHash: hash }));

      const result = await service.validateRefreshToken(mockId, 'valid_token');

      expect(result).toBe(true);
    });
  });
});
