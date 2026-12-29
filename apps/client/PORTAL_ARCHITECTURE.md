# Sinachi Health Portal — Implementation Architecture

The portal is a **multi-workspace** telemedicine shell: each stakeholder type gets its own URL segment under `/portal`, while **shared** pages (settings, help, profile) live at `/portal/{segment}` without a persona prefix.

## URL model (source of truth)

| Pattern | Purpose |
|---------|---------|
| `/[locale]/portal` | Redirects to `/[locale]/portal/patient` |
| `/[locale]/portal/patient` | Patient home (full dashboard UI) |
| `/[locale]/portal/doctor` | Doctor workspace |
| `/[locale]/portal/hospital` | Hospital / facility workspace |
| `/[locale]/portal/pharmacy` | Pharmacy workspace |
| `/[locale]/portal/diagnostic` | Diagnostic / lab workspace |
| `/[locale]/portal/settings`, `/help`, `/profile` | Shared "neutral" routes |

Types and pathname helpers live in [`types/portal.ts`](types/portal.ts): `Persona`, `getPersonaFromPathname`, `isSharedPortalPathname`, etc.

## Navigation

- **Per-persona nav** is defined in [`components/navigation/sidebar-config.ts`](components/navigation/sidebar-config.ts) as `NAV_BY_PERSONA`.
- **System** links (`Support`, `Settings`, `Profile`) are `commonPortalGroups`.
- [`usePortalNavigation`](components/navigation/usePortalNavigation.ts) chooses nav groups from the current pathname **and** filters against the user's authorized workspace list:
  - On a **persona** route the user is authorized for: persona groups + common groups.
  - On a persona route the user is **not** authorized for: common groups only (prevents unauthorized nav leaks).
  - On **settings / help / profile**: only common groups (neutral context).
  - Unknown `/portal/...` segments: common groups only.

## Workspace switching (footer account menu)

[`WorkspaceSwitcher`](components/navigation/WorkspaceSwitcher.tsx) lives inside the sidebar **footer account menu**, not the primary nav flow. Users open the account menu, then select "Switch workspace" to change context.

A persistent **context tag** in the sidebar always shows the active workspace so users never lose track of which perspective they are in.

Allowed workspace IDs come from [`lib/allowed-personas.ts`](lib/allowed-personas.ts) in development, and from session-derived claims in production via [`lib/auth/user-context.ts`](lib/auth/user-context.ts).

## Layout

[`app/[locale]/portal/layout.tsx`](app/[locale]/portal/layout.tsx) is a client shell: sidebar (desktop + mobile) uses `usePortalNavigation` for groups and context tag label. The account menu in the sidebar footer contains user info, workspace switcher, and sign-out.

## Portal authorization

### Route-level guard (middleware)

[`middleware.ts`](middleware.ts) runs `next-intl` and then [`lib/auth/portal-guard.ts`](lib/auth/portal-guard.ts):

- **Anonymous users** → redirect to `/login` with a `callbackUrl`.
- **Authenticated but unauthorized workspace** → redirect to their first allowed workspace.
- **Shared routes** → authenticated only (no workspace check).
- In **development** mode, authentication is bypassed for local development.

### User context

[`lib/auth/user-context.ts`](lib/auth/user-context.ts) derives the authenticated user and their allowed workspaces:

- Today: reads from a dev cookie / env var and returns a mock user.
- Tomorrow: decodes a JWT or calls an auth service to produce real claims.
- The caller interface does not change when the source of truth switches.

### API-level RBAC/ABAC (source of truth)

UI route guards and client-side navigation filtering are **UX improvements and defense-in-depth**. They are NOT the security boundary.

**The API is the final source of truth for access control:**

- **RBAC (Role-Based Access Control)**: Every API endpoint validates that the caller has the correct role(s) for the requested operation. A patient cannot call doctor-only endpoints; a pharmacy cannot access hospital admin data.
- **ABAC (Attribute-Based Access Control)**: Beyond role checks, API endpoints enforce attribute-based policies. A doctor can only access records for **their assigned patients**. A pharmacy can only view prescriptions **routed to their facility**. Attributes include organization membership, care-team assignment, geographic jurisdiction, and temporal access windows.
- **Client-side authorization is informational only**: If a client-side check disagrees with the API, the API wins. The UI should handle 403 responses gracefully (the `PortalDenied` component exists for this).

### How route guards, workspace visibility, and API authorization work together

```
User Request
  │
  ├─ Middleware (portalGuard)
  │   ├─ Not authenticated? → Redirect to /login
  │   ├─ Unauthorized workspace? → Redirect to first allowed workspace
  │   └─ Authorized → Continue
  │
  ├─ Client Navigation (usePortalNavigation)
  │   ├─ Only shows nav items for authorized workspaces
  │   └─ Shared routes shown for all authenticated users
  │
  └─ API Call (backend RBAC/ABAC)
      ├─ Role check: Does user's role permit this operation?
      ├─ Attribute check: Does user have relationship to this resource?
      ├─ 403 → Client renders PortalDenied
      └─ 200 → Client renders data
```

## HIPAA-safe access audit events

### What is logged vs. what must NEVER be logged

All audit events are defined in [`lib/audit/types.ts`](lib/audit/types.ts) and emitted through [`lib/audit/logger.ts`](lib/audit/logger.ts).

**Safe to log (always included):**
- User ID (opaque identifier)
- Action name (e.g. `patient.dashboard.view`, `workspace.switch`)
- Workspace context
- Resource type and resource ID (opaque)
- Timestamp
- Correlation ID for distributed tracing
- Outcome (success / denied / error)

**NEVER logged (PHI):**
- Patient names, dates of birth, or contact information
- Medical record contents (diagnoses, treatments, notes)
- Prescription details (drug names, dosages)
- Diagnostic results (lab values, imaging findings)
- Insurance information
- Any request/response body that may contain medical data

### Audit event schema

```typescript
interface AuditEvent {
  eventId: string;        // Unique event ID
  timestamp: string;      // ISO 8601
  userId: string;         // Authenticated user ID (never name/email)
  action: AuditAction;    // Enumerated action type
  workspace: string;      // Active workspace context
  resourceType?: string;  // e.g. "appointment", "prescription"
  resourceId?: string;    // Opaque identifier
  correlationId?: string; // Request-level tracing ID
  outcome: 'success' | 'denied' | 'error';
  metadata?: Record<string, string | number | boolean>;
}
```

### Example audit events

Workspace switch:
```json
{ "action": "workspace.switch", "workspace": "doctor", "outcome": "success" }
```

Access denied:
```json
{ "action": "workspace.access_denied", "workspace": "hospital", "outcome": "denied" }
```

Patient dashboard viewed:
```json
{ "action": "patient.dashboard.view", "workspace": "patient", "outcome": "success" }
```

### Error reporting

[`lib/audit/logger.ts`](lib/audit/logger.ts) also provides `reportError()` for structured client-side error reporting. Errors are logged with correlation IDs but **never** include request/response bodies that may contain PHI.

## Data architecture

### Typed domain models

[`lib/portal/types.ts`](lib/portal/types.ts) defines the data contract between UI and data layer. Patient-first domains: appointments, prescriptions, diagnostic results, health metrics, patient profile.

### AsyncResult envelope

Every data loader returns an `AsyncResult<T>` envelope with five possible states: `loading`, `success`, `error`, `empty`, `denied`. The UI components in [`components/portal/PortalStateViews.tsx`](components/portal/PortalStateViews.tsx) handle each state.

### Mock → API transition

- [`lib/portal/patient-mock.ts`](lib/portal/patient-mock.ts): typed mock fixtures for development.
- [`lib/portal/patient-loader.ts`](lib/portal/patient-loader.ts): async loader that returns `AsyncResult`. Swap the mock call for a real API call without changing the UI layer.
- [`lib/portal/use-async-data.ts`](lib/portal/use-async-data.ts): React hook for lifecycle management with retry support.

## Patient dashboard composition

Patient UI is split under [`components/portal/patient/`](components/portal/patient/) with typed mock data. The route file mounts [`PatientHomeDashboard`](components/portal/patient/PatientHomeDashboard.tsx) which uses the async data loading seam with loading/error/empty/denied states.

## Layout & design conventions

Pages are composed from two layers:

1. **`@sinachi/ui` layout primitives** ([`packages/ui/src/components/layout.tsx`](../../packages/ui/src/components/layout.tsx)): `VStack`/`Stack` (column), `HStack` (row, already `align="center"`), `Flex`, `Grid`, `Box`, `Container`.
2. **Portal Kit** ([`components/portal/shared/PortalKit.tsx`](components/portal/shared/PortalKit.tsx)): `PortalPage`, `PageHeader`, `SectionCard`, `StatGrid`/`StatCard`, `StatusBadge`, `ProgressBar`, `ListGroup`/`ListRow`, `FilterPills`, `Avatar`, `EmptyHint`.

Rules:

- No raw `<div className="flex …">` / `grid` containers. ESLint enforces this (`no-restricted-syntax` in [`eslint.config.mjs`](eslint.config.mjs)).
- Spacing goes through props: `gap={4}`, `p={{ initial: 4, lg: 6 }}`, `px`, `py`, `mt`, … — not `gap-*` / `p-*` classes on primitives.
- Don't pass `align="center"` to `HStack` (it is the default). Use `Flex` for rows that should not be vertically centred, or `HStack align="start"`.
- Interactive containers keep native semantics with `asChild`: `<HStack asChild gap={2}><button type="button">…</button></HStack>`.
- Colours only via theme tokens (`brand-primary`, `surface`, `surface-muted`, `border`, `text-muted`, `success`/`warning`/`error`/`info`), so dark mode works. Tokens live in [`packages/ui/src/theme.css`](../../packages/ui/src/theme.css).
- Custom font sizes (`text-micro`, `text-2xs`, `text-9xs`) are registered with `tailwind-merge` in `packages/ui/src/lib/utils.ts`; add any new custom scale values there too, or `cn()` will drop them.

## Testing

Tests live in `tests/` and run with Vitest:

- `tests/auth/portal-types.test.ts`: URL parsing, persona detection, context labels.
- `tests/auth/portal-guard.test.ts`: Middleware authorization matrix (login redirects, workspace enforcement).
- `tests/portal/patient-loader.test.ts`: Patient data loader contract.
- `tests/portal/async-result.test.ts`: AsyncResult type contract.

Run with `pnpm test` (client app) or `turbo run test` (monorepo).

## 90/10 rule (product guidance)

- **Shared** routes for experiences that are almost identical across roles (account, help, profile).
- **Split** persona routes for workflows that differ strongly (clinical tools, pharmacy queue, lab pipeline) so bundles and permissions stay scoped.
