import type { AuditAction, AuditEvent } from './types';

let correlationId: string | undefined;

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Set the request-scoped correlation ID (typically done once per navigation or API call). */
export function setCorrelationId(id?: string): void {
  correlationId = id ?? generateId();
}

/** Get the current correlation ID. */
export function getCorrelationId(): string {
  if (!correlationId) correlationId = generateId();
  return correlationId;
}

interface EmitOptions {
  userId: string;
  action: AuditAction;
  workspace: string;
  outcome?: AuditEvent['outcome'];
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, string | number | boolean>;
}

/**
 * Emit a PHI-safe audit event.
 *
 * Today: logs to console as structured JSON.
 * Tomorrow: send to a log aggregator (e.g. Datadog, CloudWatch) via a transport layer.
 *
 * CRITICAL: Callers must NEVER include PHI in any field.
 */
export function emitAuditEvent(opts: EmitOptions): AuditEvent {
  const event: AuditEvent = {
    eventId: generateId(),
    timestamp: new Date().toISOString(),
    userId: opts.userId,
    action: opts.action,
    workspace: opts.workspace,
    outcome: opts.outcome ?? 'success',
    resourceType: opts.resourceType,
    resourceId: opts.resourceId,
    correlationId: getCorrelationId(),
    metadata: opts.metadata,
  };

  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.info('[AUDIT]', JSON.stringify(event));
  }

  // TODO: Replace with real transport
  // await auditTransport.send(event);

  return event;
}

/**
 * Structured client-side error reporter.
 *
 * Logs errors WITHOUT PHI. Captures error type, message, and stack context.
 * Never logs request/response bodies that may contain medical data.
 */
export function reportError(
  error: unknown,
  context: { userId?: string; workspace?: string; action?: string },
): void {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack?.split('\n').slice(0, 3).join('\n') : undefined;

  const entry = {
    level: 'error' as const,
    timestamp: new Date().toISOString(),
    correlationId: getCorrelationId(),
    message,
    stack,
    ...context,
  };

  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.error('[ERROR]', JSON.stringify(entry));
  }

  // TODO: Send to error reporting service (Sentry, Datadog, etc.)
}
