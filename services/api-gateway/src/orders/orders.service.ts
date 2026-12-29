import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { nextSequentialId } from '../common/ids';
import { parseJson, toJson } from '../common/json';
import type { Order, Transaction } from '../generated/prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateOrderDto } from './dto/create-order.dto';

export interface OrderLine {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDto {
  id: string;
  status: string;
  items: OrderLine[];
  total: number;
  currency: 'NGN';
  createdAt: string;
  transactionId: string | null;
}

function toOrderDto(
  order: Order & { transaction?: Transaction | null },
): OrderDto {
  return {
    id: order.id,
    status: order.status,
    items: parseJson<OrderLine[]>(order.items, []),
    total: order.total,
    currency: 'NGN',
    createdAt: order.createdAt.toISOString(),
    transactionId: order.transaction?.id ?? null,
  };
}

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(user: AuthUser): Promise<OrderDto[]> {
    const rows = await this.prisma.order.findMany({
      where: { userId: user.id },
      include: { transaction: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toOrderDto);
  }

  /**
   * Prices the basket from the Product table, takes stock, and records the
   * order plus a pharmacy Transaction (status `pending`) that shows up in the
   * admin transactions table.
   */
  async create(user: AuthUser, dto: CreateOrderDto): Promise<OrderDto> {
    // Merge duplicate lines.
    const wanted = new Map<string, number>();
    for (const item of dto.items)
      wanted.set(item.productId, (wanted.get(item.productId) ?? 0) + item.qty);

    const order = await this.prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: [...wanted.keys()] } },
      });
      const missing = [...wanted.keys()].filter(
        (id) => !products.some((p) => p.id === id),
      );
      if (missing.length)
        throw new BadRequestException(`Unknown product: ${missing.join(', ')}`);

      const lines: OrderLine[] = products.map((p) => {
        const qty = wanted.get(p.id)!;
        if (p.stock < qty)
          throw new ConflictException(`Only ${p.stock} left of ${p.name}`);
        return {
          productId: p.id,
          name: p.name,
          qty,
          unitPrice: p.price,
          lineTotal: p.price * qty,
        };
      });
      for (const line of lines) {
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: { decrement: line.qty } },
        });
      }

      const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
      const sellers = [...new Set(products.map((p) => p.seller))];
      const created = await tx.order.create({
        data: { userId: user.id, items: toJson(lines), total },
      });

      const existing = await tx.transaction.findMany({ select: { id: true } });
      const transaction = await tx.transaction.create({
        data: {
          id: nextSequentialId(
            'TXN',
            existing.map((t) => t.id),
            90001,
          ),
          kind: 'pharmacy',
          patientName: user.name,
          providerName:
            sellers.length === 1 ? sellers[0] : 'Sinachi Care Market',
          amount: total,
          method: dto.method ?? 'Card',
          status: 'pending',
          orderId: created.id,
        },
      });

      await this.notifications.notifyUser(
        user.id,
        {
          title: 'Order placed',
          body: `${lines.map((l) => `${l.qty}× ${l.name}`).join(', ')} — ${naira(total)}. We’ll update you when it ships.`,
          tone: 'marketplace',
        },
        tx,
      );
      return { ...created, transaction };
    });
    return toOrderDto(order);
  }
}
