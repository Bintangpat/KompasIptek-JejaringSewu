import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

function buildRedisOptions(configService: ConfigService): RedisOptions {
  const isServerless = Boolean(process.env.VERCEL);
  const redisUrl = configService.get<string>('REDIS_URL');

  if (redisUrl) {
    const parsed = new URL(redisUrl);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 6379),
      username: parsed.username || undefined,
      password: parsed.password || undefined,
      ...(parsed.protocol === 'rediss:' ? { tls: {} } : {}),
      lazyConnect: true,
      maxRetriesPerRequest: isServerless ? 2 : 20,
      enableReadyCheck: !isServerless,
      retryStrategy: (times) => {
        if (isServerless && times > 2) return null;
        return Math.min(times * 50, 2000);
      },
    };
  }

  const host = configService.get<string>('REDIS_HOST', 'localhost');
  const port = Number(configService.get<number>('REDIS_PORT', 6379));
  const password = configService.get<string>('REDIS_PASSWORD') || undefined;
  const redisTls = configService.get<string>('REDIS_TLS');
  const useTls =
    redisTls === 'true' ||
    host.includes('upstash.io') ||
    host.includes('redns.redis-cloud.com');

  return {
    host,
    port,
    password,
    ...(useTls ? { tls: {} } : {}),
    lazyConnect: true,
    maxRetriesPerRequest: isServerless ? 2 : 20,
    enableReadyCheck: !isServerless,
    retryStrategy: (times) => {
      if (isServerless && times > 2) return null;
      return Math.min(times * 50, 2000);
    },
  };
}

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly configService: ConfigService) {
    super(buildRedisOptions(configService));

    // Mencegah Unhandled 'error' event mematikan proses Node.js / Vercel Function
    this.on('error', (err) => {
      this.logger.warn(`[Redis] Connection warning: ${err.message}`);
    });
  }

  async onModuleDestroy() {
    try {
      await this.quit();
    } catch {
      this.disconnect();
    }
  }
}
