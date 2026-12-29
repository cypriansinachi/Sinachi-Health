import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { nextSequentialId } from '../common/ids';
import {
  daysSince,
  lagosDateString,
  lagosInstant,
  startOfLagosMonth,
  startOfLagosWeek,
} from '../common/time';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  toAdminProvider,
  type AdminProvider,
} from '../providers/provider.mapper';
import {
  toAdminNotification,
  toApplication,
  toAuditEntry,
  toPatient,
  toTeamMember,
  toTransaction,
} from './admin.mapper';
import type {
  AdminNotification,
  AdminOverview,
  Application,
  ApplicationDecision,
  AuditEntry,
  Patient,
  TeamMember,
  Transaction,
  WeeklyPoint,
} from './admin.types';

/** apps/admin/src/data/applications.ts */
export const VERIFICATION_SLA_DAYS = 3;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** apps/admin/src/store/adminStore.ts APPLICATION_ACTION */
const APPLICATION_ACTION: Record<ApplicationDecision, string> = {
  approved: 'approved application',
  rejected: 'rejected application',
  info_requested: 'requested more information from',
};

type Tx = Prisma.TransactionClient;

function percentDelta(current: number, previous: number): string | null {
  if (!previous) return null;
  const pct = ((current - previous) / previous) * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

/**
 * Backoffice operations. Every mutation that the admin store audits
 * (application decisions, provider status, transaction review) writes an
 * AuditLog row with the acting admin's name, in the same transaction.
 */
@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private async audit(tx: Tx, actor: AuthUser, action: string, target: string) {
    const existing = await tx.auditLog.findMany({ select: { id: true } });
    await tx.auditLog.create({
      data: {
        id: nextSequentialId(
          'AUD',
          existing.map((a) => a.id),
          5001,
        ),
        actorName: actor.name,
        actorUserId: actor.id,
        action,
        target,
      },
    });
  }

  // ── Overview ───────────────────────────────────────────────────────────────

  async overview(now: Date = new Date()): Promise<AdminOverview> {
    const monthStart = startOfLagosMonth(now);
    const lastMonthStart = startOfLagosMonth(now, -1);
    const [
      applications,
      facilities,
      flagged,
      gmvThis,
      gmvLast,
      registeredPatients,
      newPatients,
      weekly,
    ] = await Promise.all([
      this.prisma.application.findMany({
        where: { status: { in: ['pending', 'info_requested'] } },
      }),
      this.prisma.provider.findMany({
        where: { type: { not: 'doctor' } },
        select: { status: true },
      }),
      this.prisma.transaction.count({
        where: { status: 'flagged', reviewed: false },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { createdAt: { gte: monthStart }, status: { not: 'refunded' } },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: {
          createdAt: { gte: lastMonthStart, lt: monthStart },
          status: { not: 'refunded' },
        },
      }),
      this.prisma.patientProfile.count(),
      this.prisma.patientProfile.count({
        where: { createdAt: { gte: monthStart } },
      }),
      this.weeklyConsultations(now),
    ]);

    const gmvThisMonth = gmvThis._sum.amount ?? 0;
    const gmvLastMonth = gmvLast._sum.amount ?? 0;
    const lastFull = weekly.at(-2)?.consultations ?? 0;
    const priorFull = weekly.at(-3)?.consultations ?? 0;

    return {
      weeklyConsultations: weekly,
      stats: {
        gmvThisMonth,
        gmvLastMonth,
        gmvDelta: percentDelta(gmvThisMonth, gmvLastMonth),
        registeredPatients,
        newPatientsThisMonth: newPatients,
        activeFacilities: facilities.filter((p) => p.status === 'active')
          .length,
        suspendedFacilities: facilities.filter((p) => p.status === 'suspended')
          .length,
        openApplications: applications.length,
        overdueApplications: applications.filter(
          (a) =>
            a.status === 'pending' &&
            daysSince(a.submittedAt, now) > VERIFICATION_SLA_DAYS,
        ).length,
        verificationSlaDays: VERIFICATION_SLA_DAYS,
        flaggedTransactions: flagged,
        consultationsWeekChange: priorFull
          ? Math.round(((lastFull - priorFull) / priorFull) * 1000) / 10
          : null,
      },
    };
  }

  /**
   * Last 12 weeks, current week last: the stored weekly history plus
   * in-progress/completed appointments from the Appointment table.
   */
  async weeklyConsultations(now: Date = new Date()): Promise<WeeklyPoint[]> {
    const thisWeek = startOfLagosWeek(now).getTime();
    const weeks = Array.from(
      { length: 12 },
      (_, i) => thisWeek - (11 - i) * WEEK_MS,
    );
    const firstDay = lagosDateString(new Date(weeks[0]));
    const [stats, visits] = await Promise.all([
      this.prisma.weeklyConsultationStat.findMany({
        where: { weekOf: { gte: new Date(weeks[0]) } },
      }),
      this.prisma.appointment.findMany({
        where: {
          status: { in: ['completed', 'in_progress'] },
          date: { gte: firstDay },
        },
        select: { date: true },
      }),
    ]);
    const counts = new Map<number, number>(weeks.map((w) => [w, 0]));
    for (const s of stats) {
      const key = startOfLagosWeek(s.weekOf).getTime();
      if (counts.has(key)) counts.set(key, counts.get(key)! + s.consultations);
    }
    for (const v of visits) {
      const key = startOfLagosWeek(lagosInstant(v.date)).getTime();
      if (counts.has(key)) counts.set(key, counts.get(key)! + 1);
    }
    return weeks.map((w) => ({
      weekOf: `${lagosDateString(new Date(w))}T00:00:00+01:00`,
      consultations: counts.get(w) ?? 0,
    }));
  }

  // ── Verifications ──────────────────────────────────────────────────────────

  async applications(): Promise<Application[]> {
    const rows = await this.prisma.application.findMany({
      orderBy: { id: 'desc' },
    });
    return rows.map(toApplication);
  }

  /**
   * Mirrors adminStore.setApplicationStatus: updates status (and note, if a
   * non-blank one is given) and, on approval, onboards the applicant as an
   * active provider unless one with that name is already listed.
   */
  async decideApplication(
    actor: AuthUser,
    id: string,
    status: ApplicationDecision,
    note?: string,
  ): Promise<Application> {
    return this.prisma.$transaction(async (tx) => {
      const application = await tx.application.findUnique({ where: { id } });
      if (!application) throw new NotFoundException('Application not found');

      const updated = await tx.application.update({
        where: { id },
        data: { status, note: note?.trim() ? note.trim() : application.note },
      });

      if (status === 'approved') {
        const alreadyListed = await tx.provider.findFirst({
          where: { name: application.name },
        });
        if (!alreadyListed) {
          const preferredId = `PRV-${application.id.slice(4)}`;
          const idTaken = await tx.provider.findUnique({
            where: { id: preferredId },
          });
          const first = await tx.provider.findFirst({
            orderBy: { listOrder: 'asc' },
            select: { listOrder: true },
          });
          await tx.provider.create({
            data: {
              ...(idTaken ? {} : { id: preferredId }),
              applicationId: application.id,
              name: application.name,
              type: application.type,
              detail: application.detail,
              city: application.city,
              status: 'active',
              rating: 0,
              reviews: 0,
              joinedAt: new Date(),
              volume30d: 0,
              email: application.email,
              listOrder: (first?.listOrder ?? 1) - 1,
              specialty: application.detail,
              verified: true,
            },
          });
        }
      }

      await this.audit(tx, actor, APPLICATION_ACTION[status], application.name);
      return toApplication(updated);
    });
  }

  // ── Providers ──────────────────────────────────────────────────────────────

  async providers(): Promise<AdminProvider[]> {
    const rows = await this.prisma.provider.findMany({
      where: { status: { in: ['active', 'suspended'] } },
      orderBy: { listOrder: 'asc' },
    });
    return rows.map(toAdminProvider);
  }

  /** Mirrors adminStore.setProviderStatus: no-op (and no audit) when unchanged. */
  async setProviderStatus(
    actor: AuthUser,
    id: string,
    status: 'active' | 'suspended',
  ): Promise<AdminProvider> {
    return this.prisma.$transaction(async (tx) => {
      const provider = await tx.provider.findUnique({ where: { id } });
      if (!provider) throw new NotFoundException('Provider not found');
      if (provider.status === status) return toAdminProvider(provider);
      const updated = await tx.provider.update({
        where: { id },
        data: { status },
      });
      await this.audit(
        tx,
        actor,
        status === 'suspended' ? 'suspended provider' : 'reactivated provider',
        provider.name,
      );
      return toAdminProvider(updated);
    });
  }

  // ── Patients ───────────────────────────────────────────────────────────────

  async patients(): Promise<Patient[]> {
    const rows = await this.prisma.patientProfile.findMany({
      orderBy: [{ lastVisit: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map(toPatient);
  }

  // ── Transactions ───────────────────────────────────────────────────────────

  async transactions(): Promise<Transaction[]> {
    const rows = await this.prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toTransaction);
  }

  /** Mirrors adminStore.markTransactionReviewed. */
  async reviewTransaction(actor: AuthUser, id: string): Promise<Transaction> {
    return this.prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.findUnique({ where: { id } });
      if (!transaction) throw new NotFoundException('Transaction not found');
      const updated = await tx.transaction.update({
        where: { id },
        data: { reviewed: true },
      });
      await this.audit(tx, actor, 'reviewed flagged transaction', id);
      return toTransaction(updated);
    });
  }

  // ── Audit, notifications, team ─────────────────────────────────────────────

  async auditLog(): Promise<AuditEntry[]> {
    const rows = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAuditEntry);
  }

  async notifications(): Promise<AdminNotification[]> {
    const rows = await this.prisma.notification.findMany({
      where: { audience: 'admin' },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAdminNotification);
  }

  async markNotificationRead(id: string): Promise<AdminNotification> {
    const existing = await this.prisma.notification.findFirst({
      where: { id, audience: 'admin' },
    });
    if (!existing) throw new NotFoundException('Notification not found');
    return toAdminNotification(
      await this.prisma.notification.update({
        where: { id },
        data: { read: true },
      }),
    );
  }

  async markAllNotificationsRead(): Promise<{ updated: number }> {
    const result = await this.prisma.notification.updateMany({
      where: { audience: 'admin', read: false },
      data: { read: true },
    });
    return { updated: result.count };
  }

  async team(): Promise<TeamMember[]> {
    const rows = await this.prisma.user.findMany({
      where: { role: 'admin' },
      orderBy: { id: 'asc' },
    });
    return rows.map(toTeamMember);
  }
}
