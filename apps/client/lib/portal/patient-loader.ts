import type { PatientDashboardData, AsyncResult } from './types';
import { gateway, GatewayError } from '@/lib/gateway/client';

/**
 * Load the patient dashboard from the API gateway (`GET /patients/me/dashboard`).
 *
 * In development, when there is no gateway session or the gateway isn't running,
 * the bundled fixtures stand in so the portal still renders.
 * Callers always receive an AsyncResult envelope — never raw data.
 */
export async function loadPatientDashboard(): Promise<AsyncResult<PatientDashboardData>> {
  try {
    const data = await gateway<PatientDashboardData>('/patients/me/dashboard');
    const hasData = data.healthMetrics.length > 0 || data.appointments.length > 0;
    if (!hasData) return { status: 'empty' };
    return { status: 'success', data };
  } catch (err) {
    if (err instanceof GatewayError) {
      if (process.env.NODE_ENV === 'development' && [0, 401, 503].includes(err.status)) {
        const { getPatientDashboardMock } = await import('./patient-mock');
        return { status: 'success', data: await getPatientDashboardMock() };
      }
      if (err.status === 403) return { status: 'denied', reason: err.message };
    }
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Unknown error loading patient dashboard',
    };
  }
}
