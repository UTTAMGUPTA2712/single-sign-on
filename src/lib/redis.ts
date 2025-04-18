import Redis from 'ioredis';

class RedisClient {
  private static instance: Redis | null = null;
  private static fallbackStore = new Map();

  private static createClient(): Redis {
    const client = new Redis({
      port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
      host: process.env.REDIS_HOST || 'localhost',
      password: process.env.REDIS_PASSWORD,
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 3) {
          return null;
        }
        return Math.min(times * 100, 3000);
      },
      reconnectOnError(err) {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
          return true;
        }
        return false;
      },
    });

    client.on('error', (error) => {
      console.warn('Redis connection error:', error);
    });

    client.on('connect', () => {
      console.log('Redis client connected');
    });

    return client;
  }

  static getClient() {
    if (!this.instance) {
      try {
        this.instance = this.createClient();
      } catch (error) {
        console.error('Failed to initialize Redis:', error);
        return null;
      }
    }
    return this.instance;
  }

  static async get(key: string): Promise<string | null> {
    try {
      const client = this.getClient();
      if (!client) {
        return this.fallbackStore.get(key) || null;
      }
      return await client.get(key);
    } catch (error) {
      console.error('Redis get error:', error);
      return this.fallbackStore.get(key) || null;
    }
  }

  static async set(
    key: string,
    value: string,
    mode: string = 'EX',
    duration: number = 3600
  ): Promise<'OK' | null> {
    try {
      const client = this.getClient();
      if (!client) {
        this.fallbackStore.set(key, value);
        return 'OK';
      }
      return await client.set(key, value, mode, duration);
    } catch (error) {
      console.error('Redis set error:', error);
      this.fallbackStore.set(key, value);
      return 'OK';
    }
  }

  static async del(key: string): Promise<number> {
    try {
      const client = this.getClient();
      if (!client) {
        this.fallbackStore.delete(key);
        return 1;
      }
      return await client.del(key);
    } catch (error) {
      console.error('Redis del error:', error);
      this.fallbackStore.delete(key);
      return 1;
    }
  }
}

export default RedisClient;
