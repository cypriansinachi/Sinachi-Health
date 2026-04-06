import { describe, it, expect } from 'vitest';
import { loadPatientDashboard } from '@/lib/portal/patient-loader';

describe('loadPatientDashboard', () => {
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
