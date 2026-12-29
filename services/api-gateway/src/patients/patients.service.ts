import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { parseJson } from '../common/json';
import {
  formatDayMonthYear,
  formatReadingTime,
  lagosDateString,
} from '../common/time';
import { PrismaService } from '../prisma/prisma.service';
import {
  OPEN_REFILL_STATUSES,
  toPrescription,
} from '../prescriptions/prescription.mapper';
import type {
  CareProgramme,
  Condition,
  DashboardAppointment,
  DiagnosticResult,
  HealthMetric,
  LabResult,
  PatientDashboardData,
} from './dashboard.types';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  /** PatientDashboardData for the caller's own patient record. */
  async dashboard(
    user: AuthUser,
    now: Date = new Date(),
  ): Promise<PatientDashboardData> {
    const profile = await this.prisma.patientProfile.findUnique({
      where: { userId: user.id },
      include: {
        healthMetrics: { orderBy: { sortOrder: 'asc' } },
        prescriptions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            refillRequests: {
              where: { status: { in: OPEN_REFILL_STATUSES } },
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
        labResults: { orderBy: [{ takenAt: 'desc' }, { createdAt: 'asc' }] },
      },
    });
    if (!profile)
      throw new NotFoundException('No patient record for this account');

    const today = lagosDateString(now);
    const upcoming = await this.prisma.appointment.findMany({
      where: {
        patientUserId: user.id,
        status: { in: ['upcoming', 'in_progress'] },
        date: { gte: today },
      },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });

    const healthMetrics: HealthMetric[] = profile.healthMetrics.map((m) => ({
      id: m.key,
      label: m.label,
      value: m.value,
      unit: m.unit,
      status: m.status as HealthMetric['status'],
      iconKey: m.iconKey as HealthMetric['iconKey'],
      kind: (m.kind ?? undefined) as HealthMetric['kind'],
      measuredAt: m.measuredAt
        ? formatReadingTime(m.measuredAt, now)
        : undefined,
      source: m.source ?? undefined,
      series: m.series ? parseJson(m.series, undefined) : undefined,
      secondarySeries: m.secondarySeries
        ? parseJson(m.secondarySeries, undefined)
        : undefined,
    }));

    const appointments: DashboardAppointment[] = upcoming.map((a, index) => ({
      id: a.id,
      title: a.title,
      doctorName: a.providerName,
      specialty: a.providerSubtitle,
      time: a.time ?? '',
      date: a.date,
      // The next visit is the highlighted one.
      isActive: index === 0,
      mode: a.visitMode === 'video' ? 'video' : 'in-person',
      location: a.location ?? undefined,
      address: a.address ?? undefined,
      durationMins: a.durationMinutes,
      prep: a.prepNote ?? undefined,
    }));

    const labResults: LabResult[] = profile.labResults.map((l) => ({
      id: l.id,
      title: l.title,
      summary: l.summary,
      date: formatDayMonthYear(l.takenAt),
      status: l.status as LabResult['status'],
      orderedBy: l.orderedBy,
    }));

    return {
      profile: {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email ?? user.email,
        avatarUrl: profile.avatarUrl ?? user.avatarUrl ?? undefined,
        dateOfBirth: profile.dateOfBirth ?? undefined,
        heightCm: profile.heightCm ?? undefined,
      },
      healthMetrics,
      appointments,
      prescriptions: profile.prescriptions.map((rx) =>
        toPrescription(rx, rx.refillRequests[0]),
      ),
      diagnosticResults: parseJson<Record<string, DiagnosticResult>>(
        profile.diagnosticResults,
        {},
      ),
      labResults,
      conditions: parseJson<Condition[]>(profile.conditions, []),
      allergies: parseJson<string[]>(profile.allergies, []),
      carePlan: parseJson<CareProgramme[]>(profile.carePlan, []),
    };
  }
}
