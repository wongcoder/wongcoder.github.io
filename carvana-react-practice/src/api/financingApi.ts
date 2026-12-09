export const VEHICLE_PRICE = 28_500;

export const APR_BY_TIER = {
  excellent: 0.059,
  good: 0.079,
  fair: 0.119,
} as const;

export type Condition = 'excellent' | 'good' | 'fair';
export type CreditTier = keyof typeof APR_BY_TIER;
export type TermMonths = 36 | 48 | 60 | 72;

export interface ApplicationPayload {
  vin: string;
  mileage: number;
  condition: Condition;
  downPayment: number;
  termMonths: TermMonths;
  creditTier: CreditTier;
  estimatedMonthlyPayment: number;
}

// Standard monthly payment formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number
): number {
  if (principal <= 0) return 0;
  const r = annualRate / 12;
  const factor = Math.pow(1 + r, months);
  return Math.round((principal * (r * factor)) / (factor - 1));
}

// Mock async API — fails ~30% of the time so you can test error/retry handling
export function submitApplication(
  payload: ApplicationPayload
): Promise<{ applicationId: string }> {
  void payload;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.3) {
        reject(new Error('Network error: Unable to submit application. Please retry.'));
        return;
      }
      resolve({
        applicationId: `CVN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      });
    }, 1000);
  });
}
