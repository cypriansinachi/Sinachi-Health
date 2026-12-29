import { Injectable, NotFoundException } from '@nestjs/common';
import type { Notification } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type PortalNotificationTone =
  | 'appointment'
  | 'care'
  | 'marketplace'
  | 'message'
  | 'system';

/**
 * apps/client/lib/mocks/notifications.ts `PortalNotification`, with `createdAt`
 * (ISO) instead of `minutesAgo`.
 */
export interface PortalNotificationDto {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  tone: PortalNotificationTone;
  read: boolean;
}

type Db = Pick<PrismaService, 'notification'>;

export function toPortalNotification(n: Notification): PortalNotificationDto {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    createdAt: n.createdAt.toISOString(),
    tone: (n.tone ?? 'system') as PortalNotificationTone,
    read: n.read,
  };
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Add a notification to a user's inbox. Pass a transaction client to include it in a transaction. */
  notifyUser(
    userId: string,
    data: { title: string; body: string; tone: PortalNotificationTone },
    db: Db = this.prisma,
  ) {
    return db.notification.create({
      data: { userId, audience: 'user', ...data },
    });
  }

  async list(userId: string): Promise<PortalNotificationDto[]> {
    const rows = await this.prisma.notification.findMany({
      where: { userId, audience: 'user' },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toPortalNotification);
  }

  async markRead(userId: string, id: string): Promise<PortalNotificationDto> {
    const existing = await this.prisma.notification.findFirst({
      where: { id, userId, audience: 'user' },
    });
    if (!existing) throw new NotFoundException('Notification not found');
    const updated = await this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    return toPortalNotification(updated);
  }

  async markAllRead(userId: string): Promise<{ updated: number }> {
    const result = await this.prisma.notification.updateMany({
      where: { userId, audience: 'user', read: false },
      data: { read: true },
    });
    return { updated: result.count };
  }
}
