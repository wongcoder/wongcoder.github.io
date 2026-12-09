import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api/mockVehicles';
import { useVehicleSearch } from './useVehicleSearch';

describe('useVehicleSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('debounces rapid query changes by 300ms', async () => {
    const spy = vi.spyOn(api, 'fetchVehicles');
    const { rerender } = renderHook(({ q }) => useVehicleSearch(q), {
      initialProps: { q: 't' },
    });

    rerender({ q: 'to' });
    rerender({ q: 'toy' });
    rerender({ q: 'toyota' });

    // Before 300ms passes, no fetch should have fired for 'toyota'
    expect(spy).not.toHaveBeenCalledWith('toyota', expect.anything());

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(spy).toHaveBeenCalledWith('toyota', expect.any(AbortSignal));
  });

  it('aborts stale in-flight requests when a newer query fires (no race condition)', async () => {
    let resolveSlow!: (value: typeof import('../types').MOCK_VEHICLES) => void;

    vi.spyOn(api, 'fetchVehicles').mockImplementation((query, signal) => {
      if (query === 'ford') {
        return new Promise((resolve, reject) => {
          resolveSlow = resolve;
          signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      }
      return Promise.resolve([
        { vin: '1', make: 'Toyota', model: 'Camry', year: 2022, price: 24990 },
      ]);
    });

    const { result, rerender } = renderHook(({ q }) => useVehicleSearch(q), {
      initialProps: { q: 'ford' },
    });

    // Trigger first debounced fetch ('ford' stays pending)
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    // User types 'toyota' while 'ford' is still in-flight
    rerender({ q: 'toyota' });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current.vehicles).toHaveLength(1);
    expect(result.current.vehicles[0].make).toBe('Toyota');

    // Even if the old 'ford' promise tries to resolve late, UI must NOT revert to Ford
    await act(async () => {
      resolveSlow([
        { vin: '2', make: 'Ford', model: 'Mustang', year: 2021, price: 28990 },
      ]);
    });

    expect(result.current.vehicles[0].make).toBe('Toyota');
    expect(result.current.error).toBeNull();
  });
});
