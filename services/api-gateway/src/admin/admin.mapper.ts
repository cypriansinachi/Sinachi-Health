import { parseJson } from '../common/json';
import type {
  Application as ApplicationRow,
  AuditLog,
  Notification,
  PatientProfile,
  Transaction as TransactionRow,
  User,
} from '../generated/prisma/client';
import type {
  AdminNotification,
  Application,
  ApplicationDocument,
  AuditEntry,
  Patient,
  TeamMember,
  Transaction,
} from './admin.types';

export function toApplication(a: ApplicationRow): Application {
  return {
    id: a.id,
    name: a.name,
    type: a.type as Application['type'],
    detail: a.detail,
    city: a.city as Application['city'],
    contactName: a.contactName,
    email: a.email,
    submittedAt: a.submittedAt.toISOString(),
    status: a.status as Application['status'],
    documents: parseJson<ApplicationDocument[]>(a.documents, []),
    note: a.note ?? undefined,
  };
}

export function toPatient(p: PatientProfile): Patient {
  return {
    id: p.id,
    name: p.fullName,
    city: p.city as Patient['city'],
    phone: p.phone,
    plan: p.plan as Patient['plan'],
    lastVisit: (p.lastVisit ?? p.createdAt).toISOString(),
    status: p.status as Patient['status'],
  };
}

export function toTransaction(t: TransactionRow): Transaction {
  return {
    id: t.id,
    kind: t.kind as Transaction['kind'],
    patient: t.patientName,
    provider: t.providerName,
    amount: t.amount,
    method: t.method as Transaction['method'],
    status: t.status as Transaction['status'],
    createdAt: t.createdAt.toISOString(),
    flagReason: t.flagReason ?? undefined,
    reviewed: t.reviewed || undefined,
  };
}

export function toAuditEntry(a: AuditLog): AuditEntry {
  return {
    id: a.id,
    actor: a.actorName,
    action: a.action,
    target: a.target,
    at: a.createdAt.toISOString(),
  };
}

export function toAdminNotification(n: Notification): AdminNotification {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    at: n.createdAt.toISOString(),
    read: n.read,
    section: (n.section ?? 'system') as AdminNotification['section'],
  };
}

export function toTeamMember(u: User): TeamMember {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: (u.teamRole ?? 'Admin') as TeamMember['role'],
    lastActive: (u.lastActiveAt ?? u.createdAt).toISOString(),
  };
}
