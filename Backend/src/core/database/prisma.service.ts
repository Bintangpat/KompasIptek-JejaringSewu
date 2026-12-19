import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
    } catch (err: any) {
      // Jangan crash saat bootstrap cold-start serverless agar CORS & error handler tetap berjalan
      this.logger.error(
        `[Prisma] Gagal koneksi awal ke database (akan mencoba ulang saat query): ${err?.message || err}`,
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
