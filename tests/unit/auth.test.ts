import { describe, it, expect, vi, beforeEach } from 'vitest';
import { transformUser, isValidEmail, getInitials, getAuthRedirectUrl } from '@/lib/auth/utils';
import type { User } from '@supabase/supabase-js';

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithOAuth: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
      refreshSession: vi.fn(),
    },
  })),
}));

describe('Auth Utils', () => {
  describe('transformUser', () => {
    it('should transform Supabase user to AuthUser', () => {
      const mockUser: Partial<User> = {
        id: 'user-123',
        email: 'test@example.com',
        user_metadata: {
          full_name: 'John Doe',
          avatar_url: 'https://example.com/avatar.jpg',
        },
        app_metadata: {
          provider: 'google',
        },
      };

      const result = transformUser(mockUser as User);

      expect(result).toEqual({
        id: 'user-123',
        email: 'test@example.com',
        name: 'John Doe',
        avatar_url: 'https://example.com/avatar.jpg',
        provider: 'google',
      });
    });

    it('should handle missing user metadata', () => {
      const mockUser: Partial<User> = {
        id: 'user-123',
        email: 'test@example.com',
        user_metadata: {},
        app_metadata: {},
      };

      const result = transformUser(mockUser as User);

      expect(result).toEqual({
        id: 'user-123',
        email: 'test@example.com',
        name: 'test@example.com',
        avatar_url: undefined,
        provider: undefined,
      });
    });

    it('should fallback to email for name when metadata is missing', () => {
      const mockUser: Partial<User> = {
        id: 'user-123',
        email: 'test@example.com',
        user_metadata: {},
      };

      const result = transformUser(mockUser as User);

      expect(result.name).toBe('test@example.com');
    });

    it('should handle missing email', () => {
      const mockUser: Partial<User> = {
        id: 'user-123',
        email: undefined,
        user_metadata: {
          name: 'John Doe',
        },
      };

      const result = transformUser(mockUser as User);

      expect(result.email).toBe('');
      expect(result.name).toBe('John Doe');
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test.example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('getInitials', () => {
    it('should generate initials from full name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Jane Mary Smith')).toBe('JM');
      expect(getInitials('Alice')).toBe('A');
    });

    it('should handle edge cases', () => {
      expect(getInitials('')).toBe('');
      expect(getInitials('   ')).toBe('');
      expect(getInitials('a b c d e')).toBe('AB');
    });

    it('should convert to uppercase', () => {
      expect(getInitials('john doe')).toBe('JD');
      expect(getInitials('alice wonderland')).toBe('AW');
    });
  });

  describe('getAuthRedirectUrl', () => {
    beforeEach(() => {
      // Reset environment variables
      delete process.env.NEXTAUTH_URL;
    });

    it('should use window.location.origin when available', () => {
      // Mock window.location
      Object.defineProperty(window, 'location', {
        value: {
          origin: 'https://example.com',
        },
        writable: true,
      });

      const result = getAuthRedirectUrl();
      expect(result).toBe('https://example.com/auth/callback');
    });

    it('should use NEXTAUTH_URL when window is not available', () => {
      // Mock server environment
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;

      process.env.NEXTAUTH_URL = 'https://production.com';

      const result = getAuthRedirectUrl();
      expect(result).toBe('https://production.com/auth/callback');

      // Restore window
      global.window = originalWindow;
    });

    it('should fallback to localhost when no environment is set', () => {
      // Mock server environment
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;

      const result = getAuthRedirectUrl();
      expect(result).toBe('http://localhost:9002/auth/callback');

      // Restore window
      global.window = originalWindow;
    });

    it('should accept custom path', () => {
      Object.defineProperty(window, 'location', {
        value: {
          origin: 'https://example.com',
        },
        writable: true,
      });

      const result = getAuthRedirectUrl('/custom/path');
      expect(result).toBe('https://example.com/custom/path');
    });
  });
});
