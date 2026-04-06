# Portal Security & Workspaces Guide

## Account vs. Workspace

A **user account** represents a single authenticated identity (email + password, SSO, etc.). An account can have multiple **workspaces** — operational contexts that determine which UI, data, and API capabilities are available.

| Concept | Definition | Example |
|---------|-----------|---------|
| Account | Authenticated identity | `ashley@sinachi.com` |
| Workspace | Operational context / lens | Patient, Doctor, Hospital Admin |
| Role | Backend permission set | `patient`, `doctor`, `hospital_admin` |

A doctor who is also a patient at the same hospital has one account but two workspaces. Switching workspaces changes the UI perspective; it does NOT change the underlying account.

## Route trust model

### Three layers of access control

```
Layer 1: Middleware (portalGuard)
  ├─ Runs on every /portal/** request
  ├─ Checks: Is the user authenticated?
  ├─ Checks: Is the requested workspace in the user's allowed list?
  └─ Redirects if either check fails

Layer 2: Client Navigation (usePortalNavigation)
  ├─ Filters sidebar items to authorized workspaces only
  ├─ Prevents navigation to unauthorized workspace routes
  └─ Informational only — does not enforce security

Layer 3: API Authorization (RBAC + ABAC)
  ├─ Final source of truth
  ├─ Every API call re-validates role + attributes
  ├─ 403 responses are handled by PortalDenied component
  └─ Never trusts client-side claims
```

### Why three layers?

- **Layer 1 (middleware)** provides early rejection and clean UX: unauthorized users see a login page instead of a broken dashboard.
- **Layer 2 (navigation)** prevents confusion: users only see nav items they can access.
- **Layer 3 (API)** is the security boundary: even if Layer 1 and 2 are bypassed (e.g. direct URL entry, browser devtools), the API enforces authorization independently.

## API-level RBAC/ABAC policy model

### RBAC: Role-Based Access Control

Each API endpoint declares which roles may call it:

```
POST /api/prescriptions       → roles: [doctor, pharmacist]
GET  /api/appointments/:id    → roles: [patient, doctor, hospital_admin]
POST /api/lab-results         → roles: [diagnostic_tech, doctor]
GET  /api/ward-occupancy      → roles: [hospital_admin]
```

### ABAC: Attribute-Based Access Control

Beyond role checks, the API validates contextual attributes:

| Policy | Attribute Check |
|--------|----------------|
| Doctor views patient record | Doctor is on the patient's care team |
| Pharmacy fills prescription | Prescription is routed to this pharmacy |
| Hospital admin views ward | Ward belongs to this hospital |
| Patient views own records | Patient ID matches the authenticated user |
| Diagnostic center views sample | Sample was submitted to this center |

### Policy enforcement flow

```
API Request → Authenticate (JWT/session)
  → Extract roles and attributes from claims
  → Check RBAC: Does the role permit this endpoint?
  → Check ABAC: Do the user's attributes satisfy the resource policy?
  → If both pass: Execute and return data
  → If either fails: Return 403 Forbidden
```

## Denial behavior

When access is denied at any layer:

| Layer | Behavior |
|-------|----------|
| Middleware (not authenticated) | Redirect to `/login?callbackUrl=...` |
| Middleware (wrong workspace) | Redirect to first allowed workspace |
| Client nav (unauthorized route) | Route not shown in sidebar; if accessed directly, common nav only |
| API (403 response) | UI renders `PortalDenied` component with reason |
| API (network error) | UI renders `PortalError` component with retry option |

## HIPAA-safe audit event schema

### Design principles

1. **Log actions, not data**: Record who did what and when, never the content of what they saw.
2. **Opaque identifiers only**: Use user IDs and resource IDs, never names, emails, or medical details.
3. **Structured and typed**: All events conform to the `AuditEvent` interface.
4. **Correlation**: Every event carries a `correlationId` for distributed tracing.

### Event schema

```typescript
interface AuditEvent {
  eventId: string;
  timestamp: string;       // ISO 8601
  userId: string;          // Opaque user ID
  action: AuditAction;     // Enumerated: 'workspace.switch', 'patient.dashboard.view', etc.
  workspace: string;       // 'patient', 'doctor', 'hospital', etc.
  resourceType?: string;   // 'appointment', 'prescription', 'diagnostic_result'
  resourceId?: string;     // Opaque resource ID
  correlationId?: string;  // Request-level tracing
  outcome: 'success' | 'denied' | 'error';
  metadata?: Record<string, string | number | boolean>;
}
```

### Examples

**User switches workspace:**
```json
{
  "eventId": "m3x2k-a1b2c3",
  "timestamp": "2026-04-06T12:00:00.000Z",
  "userId": "usr-001",
  "action": "workspace.switch",
  "workspace": "doctor",
  "outcome": "success",
  "metadata": { "previousWorkspace": "patient" }
}
```

**Access denied to hospital workspace:**
```json
{
  "eventId": "m3x2k-d4e5f6",
  "timestamp": "2026-04-06T12:01:00.000Z",
  "userId": "usr-001",
  "action": "workspace.access_denied",
  "workspace": "hospital",
  "outcome": "denied"
}
```

**Patient views dashboard:**
```json
{
  "eventId": "m3x2k-g7h8i9",
  "timestamp": "2026-04-06T12:02:00.000Z",
  "userId": "usr-001",
  "action": "patient.dashboard.view",
  "workspace": "patient",
  "outcome": "success"
}
```

### What is safe vs. unsafe to log

| Safe (always log) | Unsafe (NEVER log) |
|---|---|
| User ID | Patient name |
| Action type | Diagnosis content |
| Workspace | Prescription details |
| Resource type + ID | Lab result values |
| Timestamp | Insurance information |
| Correlation ID | Medical images |
| Outcome | Contact information |

## Future backend contract assumptions

When the backend auth service is ready, the client expects:

1. **Session cookie**: `session` cookie containing a JWT or opaque token.
2. **Token claims**: `userId`, `roles[]`, `allowedWorkspaces[]`, `organizationId`.
3. **User info endpoint**: `GET /api/auth/me` returning the `PortalUser` shape.
4. **Logout endpoint**: `POST /api/auth/logout` to invalidate the session.
5. **API authorization**: All `/api/**` endpoints independently validate the session and enforce RBAC/ABAC without trusting client-side headers.

The client-side `getPortalUser()` function in `lib/auth/user-context.ts` will switch from reading env vars to calling the user info endpoint when the backend is wired.
