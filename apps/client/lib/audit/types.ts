/**
 * PHI-safe audit event types.
 *
 * HIPAA logging rule: audit events record WHO did WHAT and WHEN,
 * but NEVER include Protected Health Information (PHI) in the event payload.
 *
 * Safe to log: user IDs, action names, resource types, timestamps, workspace context.
 * Never log: patient names, medical records content, prescription details, diagnostic results.
 */

export type AuditAction =
  | 'workspace.switch'
  | 'workspace.access_denied'
  | 'portal.login'
  | 'portal.logout'
  | 'portal.page_view'
  | 'patient.dashboard.view'
  | 'patient.appointment.view'
  | 'patient.prescription.view'
  | 'patient.diagnostic.view'
  | 'doctor.patient_list.view'
  | 'doctor.teleconsult.start'
  | 'admin.ward.view'
  | 'pharmacy.order.view'
  | 'diagnostic.sample.view';

export interface AuditEvent {
  /** Unique event ID for correlation */
  eventId: string;
  /** ISO 8601 timestamp */
  timestamp: string;
  /** Authenticated user ID (never name or email) */
  userId: string;
  /** The action performed */
  action: AuditAction;
  /** Active workspace at time of event */
  workspace: string;
  /** Resource type accessed (e.g. "appointment", "prescription") — never the resource content */
  resourceType?: string;
  /** Resource ID (opaque identifier, never PHI) */
  resourceId?: string;
  /** Request correlation ID for distributed tracing */
  correlationId?: string;
  /** Result of the action */
  outcome: 'success' | 'denied' | 'error';
  /** Additional metadata (must be PHI-free) */
  metadata?: Record<string, string | number | boolean>;
}
