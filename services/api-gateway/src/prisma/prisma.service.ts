import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/prisma/client';
import {
  createAdapter,
  DEFAULT_DATABASE_URL,
  type DbProvider,
} from './create-adapter';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  readonly dbProvider: DbProvider;

  constructor(config: ConfigService) {
    const { adapter, provider } = createAdapter(
      config.get<string>('DATABASE_URL') ?? DEFAULT_DATABASE_URL,
    );
    super({ adapter });
    this.dbProvider = provider;
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log(`Connected to ${this.dbProvider}`);
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
