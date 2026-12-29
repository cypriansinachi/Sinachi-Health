import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AuthUser } from '../auth/auth.types';
import { toJson } from '../common/json';
import { patientSubtitle } from '../common/patient-subtitle';
import { assertCanUseMode, type BoardMode } from '../common/workspace';
import type { Appointment, Prisma } from '../generated/prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { toBoardAppointment, toBookableOption } from './appointment.mapper';
import {
  bookingOutcome,
  CANCELLED,
  isClosed,
  rescheduleOutcome,
} from './appointment.rules';
import type { BoardAppointment, BookableOption } from './appointment.types';
import type {
  CreateAppointmentDto,
  RescheduleAppointmentDto,
} from './dto/appointment.dto';

/** "2027-01-08" + "10:30" → "Fri 8 Jan at 10:30" for notification copy. */
function when(date: string, time?: string | null): string {
  const d = new Date(`${date}T00:00:00Z`);
  const label = d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return time ? `${label} at ${time}` : label;
}

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(user: AuthUser, mode: BoardMode): Promise<BoardAppointment[]> {
    assertCanUseMode(user, mode);
    const rows = await this.prisma.appointment.findMany({
      where:
        mode === 'patient'
          ? { patientUserId: user.id }
          : { doctorUserId: user.id },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });
    return rows.map((a) => toBoardAppointment(a, mode));
  }

  /** Patients get providers they can book; doctors get the patients on their panel. */
  async bookable(user: AuthUser, mode: BoardMode): Promise<BookableOption[]> {
    assertCanUseMode(user, mode);
    const rows = await this.prisma.bookableOption.findMany({
      where:
        mode === 'patient'
          ? { kind: 'provider' }
          : { kind: 'patient', ownerUserId: user.id },
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map(toBookableOption);
  }

  async book(
    user: AuthUser,
    mode: BoardMode,
    dto: CreateAppointmentDto,
  ): Promise<BoardAppointment> {
    assertCanUseMode(user, mode);
    const option = dto.optionId
      ? await this.prisma.bookableOption.findUnique({
          where: { id: dto.optionId },
          include: { provider: true },
        })
      : null;
    if (dto.optionId) {
      const valid =
        option &&
        (mode === 'patient'
          ? option.kind === 'provider'
          : option.kind === 'patient' && option.ownerUserId === user.id);
      if (!valid)
        throw new BadRequestException('Unknown optionId for this mode');
    }
    const counterpart = option
      ? { name: option.name, subtitle: option.subtitle }
      : dto.counterpart;
    if (!counterpart)
      throw new BadRequestException('counterpart or optionId is required');

    const outcome = bookingOutcome(mode);
    const careSetting =
      dto.careSetting ??
      (dto.mode === 'video' ? 'Telehealth' : (option?.careSetting ?? 'Clinic'));
    const location =
      dto.mode === 'in_person'
        ? (dto.location ?? option?.location ?? null)
        : null;
    const id = `${mode === 'patient' ? 'p' : 'd'}-${randomUUID().slice(0, 8)}`;

    const base = {
      id,
      title: dto.title,
      description:
        dto.description?.trim() ||
        `${dto.title} ${mode === 'doctor' ? 'for' : 'with'} ${counterpart.name}.`,
      ...outcome,
      visitMode: dto.mode,
      date: dto.date,
      time: dto.time ?? null,
      durationMinutes: dto.durationMinutes ?? 30,
      careSetting,
      location,
      meetingUrl:
        dto.mode === 'video'
          ? (dto.meetingUrl ?? `https://sinachi.health/meet/${id}`)
          : null,
      prepNote: dto.prepNote ?? null,
      attachments: toJson(dto.attachments ?? []),
    };

    let data: Prisma.AppointmentUncheckedCreateInput;
    let notifyUserId: string | null = null;
    if (mode === 'patient') {
      const profile = await this.prisma.patientProfile.findUnique({
        where: { userId: user.id },
      });
      const doctorUserId = option?.provider?.userId ?? null;
      data = {
        ...base,
        patientUserId: user.id,
        patientName: user.name,
        patientSubtitle: profile ? patientSubtitle(profile) : 'Patient',
        doctorUserId,
        providerId: option?.providerId ?? null,
        providerName: counterpart.name,
        providerSubtitle: counterpart.subtitle,
      };
      notifyUserId =
        doctorUserId && doctorUserId !== user.id ? doctorUserId : null;
    } else {
      const provider = await this.prisma.provider.findUnique({
        where: { userId: user.id },
      });
      const doctorProfile = user.profiles.find((p) => p.persona === 'doctor');
      data = {
        ...base,
        doctorUserId: user.id,
        providerId: provider?.id ?? null,
        providerName: doctorProfile?.displayName ?? user.name,
        providerSubtitle: provider?.detail ?? 'Doctor',
        patientUserId: option?.patientUserId ?? null,
        patientName: counterpart.name,
        patientSubtitle: counterpart.subtitle,
      };
      notifyUserId =
        option?.patientUserId && option.patientUserId !== user.id
          ? option.patientUserId
          : null;
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const appt = await tx.appointment.create({ data });
      if (notifyUserId) {
        await this.notifications.notifyUser(
          notifyUserId,
          mode === 'patient'
            ? {
                title: 'New appointment request',
                body: `${user.name} requested “${appt.title}” on ${when(appt.date, appt.time)}.`,
                tone: 'appointment',
              }
            : {
                title: 'Appointment scheduled',
                body: `${appt.providerName} booked “${appt.title}” for ${when(appt.date, appt.time)}.`,
                tone: 'appointment',
              },
          tx,
        );
      }
      return appt;
    });
    return toBoardAppointment(created, mode);
  }

  async cancel(
    user: AuthUser,
    id: string,
    reason: string,
  ): Promise<BoardAppointment> {
    const appt = await this.findForUser(user, id);
    const mode = this.sideOf(user, appt);
    if (isClosed(appt.status))
      throw new ConflictException(`Appointment is already ${appt.status}`);

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.appointment.update({
        where: { id },
        data: { ...CANCELLED, cancelReason: reason.trim() },
      });
      const other = mode === 'patient' ? row.doctorUserId : row.patientUserId;
      if (other && other !== user.id) {
        await this.notifications.notifyUser(
          other,
          {
            title: 'Appointment cancelled',
            body: `${mode === 'patient' ? row.patientName : row.providerName} cancelled “${row.title}” on ${when(row.date, row.time)}. Reason: ${row.cancelReason}`,
            tone: 'appointment',
          },
          tx,
        );
      }
      return row;
    });
    return toBoardAppointment(updated, mode);
  }

  async reschedule(
    user: AuthUser,
    id: string,
    dto: RescheduleAppointmentDto,
  ): Promise<BoardAppointment> {
    const appt = await this.findForUser(user, id);
    const mode = this.sideOf(user, appt, dto.mode);
    if (isClosed(appt.status))
      throw new ConflictException(`Appointment is already ${appt.status}`);

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.appointment.update({
        where: { id },
        data: { date: dto.date, time: dto.time, ...rescheduleOutcome(mode) },
      });
      const other = mode === 'patient' ? row.doctorUserId : row.patientUserId;
      if (other && other !== user.id) {
        await this.notifications.notifyUser(
          other,
          mode === 'patient'
            ? {
                title: 'New time requested',
                body: `${row.patientName} asked to move “${row.title}” to ${when(row.date, row.time)}.`,
                tone: 'appointment',
              }
            : {
                title: 'Appointment rescheduled',
                body: `${row.providerName} moved “${row.title}” to ${when(row.date, row.time)}.`,
                tone: 'appointment',
              },
          tx,
        );
      }
      return row;
    });
    return toBoardAppointment(updated, mode);
  }

  private async findForUser(user: AuthUser, id: string): Promise<Appointment> {
    const appt = await this.prisma.appointment.findUnique({ where: { id } });
    if (
      !appt ||
      (appt.patientUserId !== user.id && appt.doctorUserId !== user.id)
    ) {
      throw new NotFoundException('Appointment not found');
    }
    return appt;
  }

  /** Which side of the appointment the caller is acting on. */
  private sideOf(
    user: AuthUser,
    appt: Appointment,
    requested?: BoardMode,
  ): BoardMode {
    const isPatient = appt.patientUserId === user.id;
    const isDoctor = appt.doctorUserId === user.id;
    if (requested) {
      if (
        (requested === 'patient' && !isPatient) ||
        (requested === 'doctor' && !isDoctor)
      ) {
        throw new ForbiddenException(
          `You are not the ${requested} on this appointment`,
        );
      }
      return requested;
    }
    return isPatient ? 'patient' : 'doctor';
  }
}
