import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { toMarketplaceProduct } from './product.mapper';

@Controller('products')
export class ProductsController {
  constructor(private readonly prisma: PrismaService) {}

  /** Public Care Market catalogue (live stock). */
  @Public()
  @Get()
  async list() {
    const rows = await this.prisma.product.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map(toMarketplaceProduct);
  }
}
