import { describe, it, expect } from 'vitest';
import type { AsyncResult } from '@/lib/portal/types';

describe('AsyncResult type contract', () => {
  it('loading state has no data', () => {
    const state: AsyncResult<string> = { status: 'loading' };
    expect(state.status).toBe('loading');
    expect('data' in state).toBe(false);
  });

  it('success state has data', () => {
    const state: AsyncResult<string> = { status: 'success', data: 'hello' };
    expect(state.status).toBe('success');
    expect(state.data).toBe('hello');
  });

  it('error state has error message', () => {
    const state: AsyncResult<string> = { status: 'error', error: 'Network failure' };
    expect(state.status).toBe('error');
    expect(state.error).toBe('Network failure');
  });

  it('empty state has no data', () => {
    const state: AsyncResult<string> = { status: 'empty' };
    expect(state.status).toBe('empty');
  });

  it('denied state has reason', () => {
    const state: AsyncResult<string> = { status: 'denied', reason: 'No permission' };
    expect(state.status).toBe('denied');
    expect(state.reason).toBe('No permission');
  });
});
