import Redis from 'ioredis';

let redis: Redis | null = null;

try {
  redis = new Redis({
    port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
    host: process.env.REDIS_HOST || 'localhost',
    password: process.env.REDIS_PASSWORD || '',
    maxRetriesPerRequest: 1,
    retryStrategy: (times) => {
      if (times > 3) {
        return null; // stop retrying after 3 attempts
      }
      return Math.min(times * 100, 3000); // wait between retries
    },
  });

  redis.on('error', (error) => {
    console.warn('Redis connection error:', error);
  });
} catch (error) {
  console.error('Failed to initialize Redis:', error);
}

// Fallback implementation when Redis is not available
const fallbackStore = new Map();

const redisFallback = {
  get: async (key: string) => fallbackStore.get(key),
  set: async (key: string, value: string, mode?: string, duration?: number) => {
    console.log('duration: ', duration);
    console.log('mode: ', mode);
    fallbackStore.set(key, value);
    return 'OK';
  },
  del: async (key: string) => {
    fallbackStore.delete(key);
    return 1;
  },
};

export default redis || redisFallback;
