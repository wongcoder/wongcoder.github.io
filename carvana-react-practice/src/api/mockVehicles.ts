import { Car, MOCK_VEHICLES } from '../types';

/**
 * Simulates an async vehicle search API that respects AbortSignal.
 * Intentionally adds a small delay so race conditions are easy to test.
 */
export function fetchVehicles(query: string, signal?: AbortSignal): Promise<Car[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }

    const timer = setTimeout(() => {
      const normalized = query.trim().toLowerCase();
      const filtered = normalized
        ? MOCK_VEHICLES.filter(
            (car) =>
              car.make.toLowerCase().includes(normalized) ||
              car.model.toLowerCase().includes(normalized)
          )
        : MOCK_VEHICLES;
      resolve(filtered);
    }, 150);

    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}
