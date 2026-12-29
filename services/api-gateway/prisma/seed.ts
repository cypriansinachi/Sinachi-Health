/**
 * Seeds the demo database from the app mocks (copied into ./seed-data).
 *
 * Replaces ALL existing rows, so it is safe to re-run. Relative dates are
 * re-anchored to the moment the seed runs:
 *   - client board dates (fixed `YYYY-MM-DD`, written against 2026-12-29) shift by whole days;
 *   - admin timestamps (fixed ISO, measured against ADMIN_MOCK_NOW) shift by the exact offset;
 *   - "today 16:30" / "+2 days" / "25 min ago" style values are computed from now.
 *
 * Run with `pnpm db:seed` (or `pnpm db:setup` / `pnpm db:reset`).
 */
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import {
  createAdapter,
  DEFAULT_DATABASE_URL,
} from '../src/prisma/create-adapter';
import { DISABLED_PASSWORD_HASH, hashPassword } from '../src/common/password';
import { toJson } from '../src/common/json';
import {
  addDays,
  daysBetween,
  lagosDateString,
  lagosInstant,
  startOfLagosWeek,
} from '../src/common/time';
import { patientSubtitle } from '../src/common/patient-subtitle';
import {
  ADMIN_MOCK_NOW,
  adminNotifications,
  adminProviders,
  applications,
  auditLog,
  patients,
  teamMembers,
  transactions,
  weeklyConsultations,
} from './seed-data/admin';
import {
  bookablePatients,
  bookableProviders,
  doctorAppointments,
  patientAppointments,
} from './seed-data/appointments-board';
import {
  providerDirectory,
  type ProviderType as DirectoryType,
} from './seed-data/directory-providers';
import { portalNotifications } from './seed-data/notifications';
import {
  MEASURED_AT,
  allergies,
  ashleyProfile,
  carePlan,
  conditions,
  dashboardAppointments,
  diagnosticResults,
  healthMetrics,
  labResults,
  prescriptions,
} from './seed-data/patient';
import { marketplaceProducts } from './seed-data/products';
import {
  DEMO_PASSWORD,
  ashleyOnDamianPanel,
  ashleyPastOrder,
  damianBookable,
  damianProvider,
  demoUsers,
} from './seed-data/users';

/** The "today" the client board mocks were written against. */
const CLIENT_MOCK_TODAY = '2026-12-29';
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

const DIRECTORY_TYPE: Record<DirectoryType, string> = {
  Doctor: 'doctor',
  Hospital: 'hospital',
  Pharmacy: 'pharmacy',
  'Diagnostic Center': 'diagnostic',
};

async function main() {
  const { adapter } = createAdapter(
    process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
  );
  const prisma = new PrismaClient({ adapter });

  const now = new Date();
  const today = lagosDateString(now);
  const dayShift = daysBetween(CLIENT_MOCK_TODAY, today);
  const msShift = now.getTime() - Date.parse(ADMIN_MOCK_NOW);
  const shiftIso = (iso: string) => new Date(Date.parse(iso) + msShift);
  const shiftDate = (date: string) => addDays(date, dayShift);
  const daysAgo = (days: number) => new Date(now.getTime() - days * DAY_MS);

  try {
    // ── Wipe (children first) ────────────────────────────────────────────────
    await prisma.$transaction([
      prisma.refillRequest.deleteMany(),
      prisma.prescription.deleteMany(),
      prisma.labResult.deleteMany(),
      prisma.healthMetric.deleteMany(),
      prisma.appointment.deleteMany(),
      prisma.bookableOption.deleteMany(),
      prisma.transaction.deleteMany(),
      prisma.order.deleteMany(),
      prisma.notification.deleteMany(),
      prisma.auditLog.deleteMany(),
      prisma.userSettings.deleteMany(),
      prisma.provider.deleteMany(),
      prisma.application.deleteMany(),
      prisma.patientProfile.deleteMany(),
      prisma.product.deleteMany(),
      prisma.weeklyConsultationStat.deleteMany(),
      prisma.user.deleteMany(),
    ]);

    // ── Users ────────────────────────────────────────────────────────────────
    const demoHash = await hashPassword(DEMO_PASSWORD);
    const { ashley, damian, admin } = demoUsers;
    const teamLastActive = (name: string) => {
      const member = teamMembers.find((m) => m.name === name);
      return member ? shiftIso(member.lastActive) : null;
    };

    await prisma.user.create({
      data: {
        id: ashley.id,
        email: ashley.email,
        name: ashley.name,
        passwordHash: demoHash,
        role: ashley.role,
        personas: toJson(ashley.profiles),
        initials: ashley.initials,
        avatarUrl: ashley.avatarUrl,
        phone: ashley.phone,
        createdAt: daysAgo(350),
      },
    });
    await prisma.user.create({
      data: {
        id: damian.id,
        email: damian.email,
        name: damian.name,
        passwordHash: demoHash,
        role: damian.role,
        personas: toJson(damian.profiles),
        initials: damian.initials,
        avatarUrl: damian.avatarUrl,
        phone: damian.phone,
        createdAt: daysAgo(damianProvider.joinedAtDaysAgo),
      },
    });
    await prisma.user.create({
      data: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        passwordHash: demoHash,
        role: admin.role,
        personas: toJson(admin.profiles),
        initials: admin.initials,
        avatarUrl: admin.avatarUrl,
        phone: admin.phone,
        teamRole: admin.teamRole,
        lastActiveAt: teamLastActive(admin.name),
      },
    });
    // The rest of the backoffice team: listed on /admin/team, no password yet.
    for (const member of teamMembers.filter((m) => m.id !== admin.id)) {
      await prisma.user.create({
        data: {
          id: member.id,
          email: member.email,
          name: member.name,
          passwordHash: DISABLED_PASSWORD_HASH,
          role: 'admin',
          initials: member.name
            .split(/\s+/)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          teamRole: member.role,
          lastActiveAt: shiftIso(member.lastActive),
        },
      });
    }

    // ── Patient profiles ─────────────────────────────────────────────────────
    const ashleySubtitle = patientSubtitle(ashleyProfile, now);
    const lastCompleted = patientAppointments
      .filter((a) => a.status === 'completed')
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    await prisma.patientProfile.create({
      data: {
        id: ashleyProfile.id,
        userId: ashley.id,
        fullName: ashleyProfile.fullName,
        email: ashley.email,
        avatarUrl: ashleyProfile.avatarUrl,
        dateOfBirth: ashleyProfile.dateOfBirth,
        heightCm: ashleyProfile.heightCm,
        sex: ashleyProfile.sex,
        mrn: ashleyProfile.mrn,
        city: ashleyProfile.city,
        phone: ashleyProfile.phone,
        plan: ashleyProfile.plan,
        status: ashleyProfile.status,
        lastVisit: lagosInstant(
          shiftDate(lastCompleted.date),
          lastCompleted.time,
        ),
        conditions: toJson(conditions),
        allergies: toJson(allergies),
        carePlan: toJson(carePlan),
        diagnosticResults: toJson(diagnosticResults),
        createdAt: daysAgo(350),
      },
    });
    for (const p of patients) {
      await prisma.patientProfile.create({
        data: {
          id: p.id,
          fullName: p.name,
          city: p.city,
          phone: p.phone,
          plan: p.plan,
          status: p.status,
          lastVisit: shiftIso(p.lastVisit),
          createdAt: daysAgo(200),
        },
      });
    }

    // ── Providers ────────────────────────────────────────────────────────────
    let listOrder = 0;
    for (const p of adminProviders) {
      listOrder += 1;
      await prisma.provider.create({
        data: {
          id: p.id,
          name: p.name,
          type: p.type,
          detail: p.detail,
          city: p.city,
          status: p.status,
          rating: p.rating,
          reviews: p.reviews,
          joinedAt: shiftIso(p.joinedAt),
          volume30d: p.volume30d,
          email: p.email,
          listOrder,
          // Admin-only mock: directory fields fall back to defaults in ProvidersService.
          verified: p.status === 'active',
        },
      });
    }
    const directoryWithDamian = [
      ...providerDirectory.map((p, index) => ({
        ...p,
        adminType: DIRECTORY_TYPE[p.type],
        detail: p.specialty,
        userId: null as string | null,
        joinedAt: daysAgo(300 - index * 20),
        volume30d: Math.round(p.reviews / 4),
        email: `${p.id.replace(/^provider-/, '')}@partners.sinachi.health`,
      })),
      {
        ...damianProvider,
        type: 'Doctor' as DirectoryType,
        adminType: 'doctor',
        userId: damian.id,
        joinedAt: daysAgo(damianProvider.joinedAtDaysAgo),
      },
    ];
    for (const p of directoryWithDamian) {
      listOrder += 1;
      await prisma.provider.create({
        data: {
          id: p.id,
          userId: p.userId,
          name: p.name,
          type: p.adminType,
          detail: p.detail,
          city: 'Lagos',
          status: 'active',
          rating: p.rating,
          reviews: p.reviews,
          joinedAt: p.joinedAt,
          volume30d: p.volume30d,
          email: p.email,
          listOrder: 100 + listOrder,
          specialty: p.specialty,
          facility: p.facility,
          area: p.area,
          address: p.address,
          distanceKm: p.distanceKm,
          nextSlot: p.nextSlot,
          nextSlotInHours: p.nextSlotInHours,
          hours: p.hours,
          languages: toJson(p.languages),
          hmos: toJson(p.hmos),
          fee: p.fee,
          telehealth: p.telehealth,
          verified: p.verified,
          about: p.about,
          services: toJson(p.services),
          yearsExperience: p.yearsExperience,
        },
      });
    }

    // ── Verification applications ────────────────────────────────────────────
    for (const a of applications) {
      await prisma.application.create({
        data: {
          id: a.id,
          name: a.name,
          type: a.type,
          detail: a.detail,
          city: a.city,
          contactName: a.contactName,
          email: a.email,
          submittedAt: shiftIso(a.submittedAt),
          status: a.status,
          documents: toJson(a.documents),
          note: a.note,
        },
      });
    }

    // ── Appointments ─────────────────────────────────────────────────────────
    for (const a of dashboardAppointments) {
      await prisma.appointment.create({
        data: {
          id: a.id,
          patientUserId: ashley.id,
          doctorUserId: a.withDamian ? damian.id : null,
          providerId: a.withDamian ? damianProvider.id : null,
          title: a.title,
          description: a.description,
          status: 'upcoming',
          statusNote: 'Confirmed',
          visitMode: a.mode,
          date: addDays(today, a.dayOffset),
          time: a.time,
          durationMinutes: a.durationMins,
          patientName: ashley.name,
          patientSubtitle: ashleySubtitle,
          providerName: a.doctorName,
          providerSubtitle: a.specialty,
          careSetting: a.careSetting,
          location: a.location,
          address: a.address,
          meetingUrl: a.meetingUrl,
          prepNote: a.prep,
          attachments: toJson([]),
        },
      });
    }
    for (const a of patientAppointments) {
      await prisma.appointment.create({
        data: {
          id: a.id,
          patientUserId: ashley.id,
          title: a.title,
          description: a.description,
          status: a.status,
          statusNote: a.statusNote,
          visitMode: a.mode,
          date: shiftDate(a.date),
          time: a.time,
          durationMinutes: a.durationMinutes,
          patientName: ashley.name,
          patientSubtitle: ashleySubtitle,
          providerName: a.counterpart.name,
          providerSubtitle: a.counterpart.subtitle,
          careSetting: a.careSetting,
          location: a.location,
          meetingUrl: a.meetingUrl,
          prepNote: a.prepNote,
          attachments: toJson(a.attachments),
          cancelReason: a.cancelReason,
        },
      });
    }
    // The client's doctor workspace runs on Ashley's session (her "Dr. Ashley Curtin"
    // doctor persona), so the doctor-board mock is her panel.
    for (const a of doctorAppointments) {
      await prisma.appointment.create({
        data: {
          id: a.id,
          doctorUserId: ashley.id,
          title: a.title,
          description: a.description,
          status: a.status,
          statusNote: a.statusNote,
          visitMode: a.mode,
          date: shiftDate(a.date),
          time: a.time,
          durationMinutes: a.durationMinutes,
          patientName: a.counterpart.name,
          patientSubtitle: a.counterpart.subtitle,
          providerName: 'Dr. Ashley Curtin',
          providerSubtitle: 'Neurology',
          careSetting: a.careSetting,
          location: a.location,
          meetingUrl: a.meetingUrl,
          prepNote: a.prepNote,
          attachments: toJson(a.attachments),
          cancelReason: a.cancelReason,
        },
      });
    }

    // ── Booking options ──────────────────────────────────────────────────────
    const providerOptions = [
      { ...damianBookable, providerId: damianProvider.id },
      ...bookableProviders,
    ];
    for (const [index, o] of providerOptions.entries()) {
      await prisma.bookableOption.create({
        data: {
          id: o.id,
          kind: 'provider',
          providerId: 'providerId' in o ? o.providerId : null,
          name: o.name,
          subtitle: o.subtitle,
          careSetting: o.careSetting,
          modes: toJson(o.modes),
          location: o.location,
          fee: o.fee,
          nextAvailable: o.nextAvailable,
          sortOrder: index,
        },
      });
    }
    for (const [index, o] of bookablePatients.entries()) {
      await prisma.bookableOption.create({
        data: {
          id: o.id,
          kind: 'patient',
          ownerUserId: ashley.id,
          name: o.name,
          subtitle: o.subtitle,
          careSetting: o.careSetting,
          modes: toJson(o.modes),
          location: o.location,
          fee: o.fee,
          nextAvailable: o.nextAvailable,
          sortOrder: index,
        },
      });
    }
    await prisma.bookableOption.create({
      data: {
        id: ashleyOnDamianPanel.id,
        kind: 'patient',
        ownerUserId: damian.id,
        patientUserId: ashley.id,
        name: ashleyOnDamianPanel.name,
        subtitle: ashleySubtitle,
        careSetting: ashleyOnDamianPanel.careSetting,
        modes: toJson(ashleyOnDamianPanel.modes),
        location: ashleyOnDamianPanel.location,
        fee: ashleyOnDamianPanel.fee,
        nextAvailable: ashleyOnDamianPanel.nextAvailable,
      },
    });

    // ── Clinical record ──────────────────────────────────────────────────────
    for (const [index, rx] of prescriptions.entries()) {
      await prisma.prescription.create({
        data: {
          id: rx.id,
          patientId: ashleyProfile.id,
          name: rx.name,
          instruction: rx.instruction,
          purpose: rx.purpose,
          schedule: toJson(rx.schedule),
          doses: toJson(rx.doses),
          supplyDays: rx.supplyDays,
          prescriber: damian.name,
          sortOrder: index,
        },
      });
    }
    for (const lab of labResults) {
      await prisma.labResult.create({
        data: {
          id: lab.id,
          patientId: ashleyProfile.id,
          title: lab.title,
          summary: lab.summary,
          takenAt: lagosInstant(addDays(today, lab.dayOffset), '09:00'),
          status: lab.status,
          orderedBy: lab.orderedBy,
        },
      });
    }
    for (const [index, m] of healthMetrics.entries()) {
      const when = m.measuredAt ? MEASURED_AT[m.measuredAt] : undefined;
      await prisma.healthMetric.create({
        data: {
          patientId: ashleyProfile.id,
          key: m.id,
          kind: m.kind,
          label: m.label,
          value: m.value,
          unit: m.unit,
          status: m.status,
          iconKey: m.iconKey,
          measuredAt: when
            ? lagosInstant(addDays(today, -when[0]), when[1])
            : null,
          source: m.source,
          series: m.series ? toJson(m.series) : null,
          secondarySeries: m.secondarySeries ? toJson(m.secondarySeries) : null,
          sortOrder: index,
        },
      });
    }

    // ── Notifications ────────────────────────────────────────────────────────
    for (const n of portalNotifications) {
      await prisma.notification.create({
        data: {
          id: n.id,
          userId: ashley.id,
          audience: 'user',
          title: n.title,
          body: n.body,
          tone: n.tone,
          read: n.read,
          createdAt: new Date(now.getTime() - n.minutesAgo * 60_000),
        },
      });
    }
    await prisma.notification.create({
      data: {
        id: 'notif-damian-today',
        userId: damian.id,
        audience: 'user',
        title: 'Appointment today',
        body: `Blood pressure review with ${ashley.name} at 4:30 PM.`,
        tone: 'appointment',
        read: false,
        createdAt: new Date(now.getTime() - 30 * 60_000),
      },
    });
    for (const n of adminNotifications) {
      await prisma.notification.create({
        data: {
          id: n.id,
          audience: 'admin',
          title: n.title,
          body: n.body,
          section: n.section,
          read: n.read,
          createdAt: shiftIso(n.at),
        },
      });
    }

    // ── Care Market ──────────────────────────────────────────────────────────
    for (const [index, p] of marketplaceProducts.entries()) {
      await prisma.product.create({
        data: {
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          currency: p.currency,
          icon: p.icon,
          pack: p.pack,
          description: p.description,
          howToUse: p.howToUse,
          seller: p.seller,
          rating: p.rating,
          reviews: p.reviews,
          stock: p.stock,
          tags: toJson(p.tags),
          careGoals: toJson(p.careGoals),
          pharmacistReview: p.pharmacistReview,
          requiresPrescription: p.requiresPrescription,
          delivery: p.delivery,
          sortOrder: index,
        },
      });
    }
    const pastProduct = marketplaceProducts.find(
      (p) => p.id === ashleyPastOrder.productId,
    )!;
    const pastTotal = pastProduct.price * ashleyPastOrder.qty;
    const pastAt = daysAgo(ashleyPastOrder.daysAgo);
    await prisma.order.create({
      data: {
        id: ashleyPastOrder.id,
        userId: ashley.id,
        items: toJson([
          {
            productId: pastProduct.id,
            name: pastProduct.name,
            qty: ashleyPastOrder.qty,
            unitPrice: pastProduct.price,
            lineTotal: pastTotal,
          },
        ]),
        total: pastTotal,
        status: 'delivered',
        createdAt: pastAt,
      },
    });

    // ── Transactions ─────────────────────────────────────────────────────────
    for (const t of transactions) {
      await prisma.transaction.create({
        data: {
          id: t.id,
          kind: t.kind,
          patientName: t.patient,
          providerName: t.provider,
          amount: t.amount,
          method: t.method,
          status: t.status,
          flagReason: t.flagReason,
          reviewed: t.reviewed ?? false,
          createdAt: shiftIso(t.createdAt),
        },
      });
    }
    await prisma.transaction.create({
      data: {
        id: ashleyPastOrder.transactionId,
        kind: 'pharmacy',
        patientName: ashley.name,
        providerName: pastProduct.seller,
        amount: pastTotal,
        method: 'Card',
        status: 'settled',
        orderId: ashleyPastOrder.id,
        createdAt: pastAt,
      },
    });

    // ── Audit log ────────────────────────────────────────────────────────────
    for (const entry of auditLog) {
      const actor = teamMembers.find((m) => m.name === entry.actor);
      await prisma.auditLog.create({
        data: {
          id: entry.id,
          actorName: entry.actor,
          actorUserId: actor?.id ?? null,
          action: entry.action,
          target: entry.target,
          createdAt: shiftIso(entry.at),
        },
      });
    }

    // ── Weekly consultation history (last 12 weeks, current week last) ───────
    const thisWeek = startOfLagosWeek(now).getTime();
    for (const [index, w] of weeklyConsultations.entries()) {
      const weeksBack = weeklyConsultations.length - 1 - index;
      await prisma.weeklyConsultationStat.create({
        data: {
          weekOf: new Date(thisWeek - weeksBack * WEEK_MS),
          consultations: w.consultations,
        },
      });
    }

    const counts = {
      users: await prisma.user.count(),
      patients: await prisma.patientProfile.count(),
      providers: await prisma.provider.count(),
      applications: await prisma.application.count(),
      appointments: await prisma.appointment.count(),
      products: await prisma.product.count(),
      transactions: await prisma.transaction.count(),
      notifications: await prisma.notification.count(),
    };
    console.log(`Seeded (today = ${today}):`, counts);
    console.log(
      `Demo logins (password "${DEMO_PASSWORD}"): ${ashley.email}, ${damian.email}, ${admin.email}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
