import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { loadPatientDashboard } from '@/lib/portal/patient-loader';
import { getPatientDashboardMock } from '@/lib/portal/patient-mock';

/** The gateway serves the same fixture the mock returns (it is seeded from it). */
function mockGateway(status: number, body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })),
  );
}

describe('loadPatientDashboard', () => {
  beforeEach(async () => mockGateway(200, await getPatientDashboardMock()));
  afterEach(() => vi.unstubAllGlobals());

  it('calls the gateway proxy', async () => {
    await loadPatientDashboard();
    expect(fetch).toHaveBeenCalledWith('/api/gateway/patients/me/dashboard', expect.objectContaining({ method: 'GET' }));
  });

  it('reports a forbidden response as denied', async () => {
    mockGateway(403, { message: 'Patients only' });
    expect(await loadPatientDashboard()).toEqual({ status: 'denied', reason: 'Patients only' });
  });

  it('reports a server error', async () => {
    mockGateway(500, { message: 'Boom' });
    expect(await loadPatientDashboard()).toEqual({ status: 'error', error: 'Boom' });
  });

  it('returns success status with patient data', async () => {
    const result = await loadPatientDashboard();
    expect(result.status).toBe('success');
    if (result.status !== 'success') throw new Error('Expected success');

    expect(result.data.profile.fullName).toBeTruthy();
    expect(result.data.healthMetrics.length).toBeGreaterThan(0);
    expect(result.data.appointments.length).toBeGreaterThan(0);
    expect(result.data.prescriptions.length).toBeGreaterThan(0);
  });

  it('returns data matching typed shape', async () => {
    const result = await loadPatientDashboard();
    if (result.status !== 'success') throw new Error('Expected success');

    const metric = result.data.healthMetrics[0]!;
    expect(metric).toHaveProperty('id');
    expect(metric).toHaveProperty('label');
    expect(metric).toHaveProperty('value');
    expect(metric).toHaveProperty('unit');
    expect(metric).toHaveProperty('status');
    expect(metric).toHaveProperty('iconKey');
  });

  it('returns diagnostic results keyed by label', async () => {
    const result = await loadPatientDashboard();
    if (result.status !== 'success') throw new Error('Expected success');

    expect(result.data.diagnosticResults).toHaveProperty('Heart Rhythm');
    const hr = result.data.diagnosticResults['Heart Rhythm']!;
    expect(hr.title).toBeTruthy();
    expect(hr.feedbacks.length).toBeGreaterThan(0);
    expect(hr.images.length).toBeGreaterThan(0);
  });
});
