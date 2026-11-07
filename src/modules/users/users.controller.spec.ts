import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock = {
    findById: vi.fn(),
    updateMe: vi.fn(),
  };

  const prismaUser = {
    id: 'user-1',
    email: 'casey@example.com',
    passwordHash: 'argon2-hash',
    firstName: 'Casey',
    lastName: 'Example',
    defaultCurrency: 'PHP',
    isActive: true,
    emailVerifiedAt: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersServiceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns the safe profile of the authenticated user', async () => {
    usersServiceMock.findById.mockResolvedValue(prismaUser);

    const result = await controller.getMe({ id: 'user-1' });

    expect(usersServiceMock.findById).toHaveBeenCalledWith('user-1');
    expect(result).toMatchObject({
      success: true,
      data: {
        id: 'user-1',
        email: 'casey@example.com',
        firstName: 'Casey',
        lastName: 'Example',
        isActive: true,
        emailVerifiedAt: null,
        createdAt: prismaUser.createdAt,
        updatedAt: prismaUser.updatedAt,
      },
    });
  });

  it('never exposes passwordHash or defaultCurrency', async () => {
    usersServiceMock.findById.mockResolvedValue(prismaUser);

    const result = await controller.getMe({ id: 'user-1' });

    expect(result.data).not.toHaveProperty('passwordHash');
    expect(result.data).not.toHaveProperty('defaultCurrency');
    expect(result.data).not.toHaveProperty('accessToken');
    expect(result.data).not.toHaveProperty('refreshToken');
  });

  it('rejects when the user no longer exists', async () => {
    usersServiceMock.findById.mockResolvedValue(null);

    await expect(controller.getMe({ id: 'user-1' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects an inactive user', async () => {
    usersServiceMock.findById.mockResolvedValue({
      ...prismaUser,
      isActive: false,
    });

    await expect(controller.getMe({ id: 'user-1' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('updates the profile from the token identity and returns the safe projection', async () => {
    usersServiceMock.updateMe.mockResolvedValue({
      ...prismaUser,
      firstName: 'Renamed',
      lastName: 'Person',
    });

    const result = await controller.updateMe(
      { id: 'user-1' },
      { firstName: 'Renamed', lastName: 'Person' },
    );

    expect(usersServiceMock.updateMe).toHaveBeenCalledWith('user-1', {
      firstName: 'Renamed',
      lastName: 'Person',
    });
    expect(result).toMatchObject({
      success: true,
      data: {
        id: 'user-1',
        email: 'casey@example.com',
        firstName: 'Renamed',
        lastName: 'Person',
      },
    });
  });

  it('never exposes sensitive fields after an update', async () => {
    usersServiceMock.updateMe.mockResolvedValue(prismaUser);

    const result = await controller.updateMe(
      { id: 'user-1' },
      { firstName: 'Casey', lastName: 'Example' },
    );

    expect(result.data).not.toHaveProperty('passwordHash');
    expect(result.data).not.toHaveProperty('defaultCurrency');
    expect(result.data).not.toHaveProperty('accessToken');
    expect(result.data).not.toHaveProperty('refreshToken');
  });
});
