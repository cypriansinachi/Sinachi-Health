import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { NotificationsService } from '../notifications/notifications.service';
import type { Prescription } from '../patients/dashboard.types';
import { PrismaService } from '../prisma/prisma.service';
import { OPEN_REFILL_STATUSES, toPrescription } from './prescription.mapper';

/** Where refills are routed for the demo (the patient's linked pharmacy in the directory). */
export const DEFAULT_REFILL_PHARMACY = 'Sinachi Pharmacy — Oniru';

@Injectable()
export class PrescriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /**
   * Opens a refill request for one of the caller's prescriptions. Idempotent: if a
   * request is already open, it is returned unchanged (no duplicate notification).
   */
  async requestRefill(
    user: AuthUser,
    prescriptionId: string,
  ): Promise<Prescription> {
    const rx = await this.prisma.prescription.findFirst({
      where: { id: prescriptionId, patient: { userId: user.id } },
      include: {
        refillRequests: {
          where: { status: { in: OPEN_REFILL_STATUSES } },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
    if (!rx) throw new NotFoundException('Prescription not found');
    if (rx.refillRequests[0]) return toPrescription(rx, rx.refillRequests[0]);

    const refill = await this.prisma.$transaction(async (tx) => {
      const created = await tx.refillRequest.create({
        data: {
          prescriptionId: rx.id,
          patientId: rx.patientId,
          pharmacy: DEFAULT_REFILL_PHARMACY,
        },
      });
      await this.notifications.notifyUser(
        user.id,
        {
          title: 'Refill requested',
          body: `Your ${rx.name} refill request was sent to ${DEFAULT_REFILL_PHARMACY}. We’ll let you know when it’s ready.`,
          tone: 'care',
        },
        tx,
      );
      return created;
    });
    return toPrescription(rx, refill);
  }
}
