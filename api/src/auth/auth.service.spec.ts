
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrismaService = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AuthService(
      mockPrismaService as any,
      mockJwtService as any,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
