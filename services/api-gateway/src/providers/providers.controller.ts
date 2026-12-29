import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { toDirectoryProvider } from './provider.mapper';

@Controller('providers')
export class ProvidersController {
  constructor(private readonly prisma: PrismaService) {}

  /** Public patient directory: active providers only. */
  @Public()
  @Get()
  async list() {
    const rows = await this.prisma.provider.findMany({
      where: { status: 'active' },
      orderBy: { listOrder: 'asc' },
    });
    return rows.map(toDirectoryProvider);
  }
}
