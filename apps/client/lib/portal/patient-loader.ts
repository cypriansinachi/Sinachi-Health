import type { PatientDashboardData, AsyncResult } from './types';
import { getPatientDashboardMock } from './patient-mock';

/**
 * Load patient dashboard data.
 *
 * Today: returns mock fixtures after a simulated delay.
 * Tomorrow: call a real API endpoint with workspace-aware auth headers.
 *
 * Callers always receive an AsyncResult envelope — never raw data.
 */
export async function loadPatientDashboard(): Promise<AsyncResult<PatientDashboardData>> {
  try {
    // TODO: Replace with real API call
    // const res = await fetch('/api/portal/patient/dashboard', { headers: ... });
    // if (res.status === 403) return { status: 'denied', reason: 'Insufficient permissions' };
    // if (!res.ok) return { status: 'error', error: res.statusText };
    // const data = await res.json();

    const data = await getPatientDashboardMock();

    const hasData = data.healthMetrics.length > 0 || data.appointments.length > 0;
    if (!hasData) return { status: 'empty' };

    return { status: 'success', data };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Unknown error loading patient dashboard',
    };
  }
}
