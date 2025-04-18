import { cookies } from 'next/headers';
import { jwtDecode } from 'jwt-decode';
import redis from './redis';

interface SessionUser {
  user_id: string;
  email: string;
  [key: string]: any;
}

interface JwtPayload {
  sub: string;
  user: SessionUser;
  [key: string]: any;
}

interface SessionData {
  user?: SessionUser;
  accessToken?: string;
  isValid: boolean;
}

export class SessionManager {
  static async getSession(): Promise<SessionData> {
    const cookieStore = cookies();
    const token = (await cookieStore).get('jwt')?.value;

    if (!token) {
      return { isValid: false };
    }

    try {
      // Decode token to get user_id
      const decoded = jwtDecode<JwtPayload>(token);
      const userId = decoded?.user?.user_id;

      if (!userId) {
        return { isValid: false };
      }

      // Check if session exists in Redis
      const sessionData = await redis.get(`session:${userId}`);
      if (!sessionData) {
        return { isValid: false };
      }

      const session = JSON.parse(sessionData);
      if (session.access_token !== token) {
        return { isValid: false };
      }

      return {
        user: decoded.user,
        accessToken: token,
        isValid: true
      };
    } catch (error) {
      console.error('Session validation error:', error);
      return { isValid: false };
    }
  }

  static async createSession(userId: string, token: string, duration: number): Promise<void> {
    try {
      await redis.set(
        `session:${userId}`,
        JSON.stringify({ access_token: token }),
        'EX',
        duration
      );
    } catch (error) {
      console.error('Session creation error:', error);
      throw new Error('Failed to create session');
    }
  }

  static async invalidateSession(userId: string): Promise<void> {
    try {
      await redis.del(`session:${userId}`);
    } catch (error) {
      console.error('Session invalidation error:', error);
      throw new Error('Failed to invalidate session');
    }
  }

  static async refreshSession(userId: string, duration: number): Promise<void> {
    try {
      const sessionData = await redis.get(`session:${userId}`);
      if (sessionData) {
        await redis.set(`session:${userId}`, sessionData, 'EX', duration);
      }
    } catch (error) {
      console.error('Session refresh error:', error);
      throw new Error('Failed to refresh session');
    }
  }
}
