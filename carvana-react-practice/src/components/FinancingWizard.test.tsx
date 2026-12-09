import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api/financingApi';
import { FinancingWizard } from './FinancingWizard';

const VALID_VIN = '1HGBH41JXMN109186';

describe('FinancingWizard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates Step 1 fields before advancing to Step 2', async () => {
    const user = userEvent.setup();
    render(<FinancingWizard />);

    // Try advancing with empty/invalid fields
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText(/17/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/down payment/i)).not.toBeInTheDocument();

    // Fill valid Step 1 values
    await user.type(screen.getByLabelText(/vin/i), VALID_VIN);
    await user.type(screen.getByLabelText(/mileage/i), '42000');
    await user.selectOptions(screen.getByLabelText(/condition/i), 'good');
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Should now be on Step 2
    expect(screen.getByLabelText(/down payment/i)).toBeInTheDocument();
  });

  it('computes live monthly payment on Step 2 and preserves Step 1 values when going Back', async () => {
    const user = userEvent.setup();
    render(<FinancingWizard />);

    await user.type(screen.getByLabelText(/vin/i), VALID_VIN);
    await user.type(screen.getByLabelText(/mileage/i), '35000');
    await user.selectOptions(screen.getByLabelText(/condition/i), 'excellent');
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Set downPayment = 3500, term = 60, creditTier = excellent (0.059)
    // Principal = 28500 - 3500 = 25000 -> calculateMonthlyPayment(25000, 0.059, 60) === 482
    const downPaymentInput = screen.getByLabelText(/down payment/i);
    await user.clear(downPaymentInput);
    await user.type(downPaymentInput, '3500');
    await user.selectOptions(screen.getByLabelText(/term/i), '60');
    await user.selectOptions(screen.getByLabelText(/credit tier/i), 'excellent');

    expect(screen.getByText(/\$482/)).toBeInTheDocument();

    // Navigate back to Step 1 and verify values are preserved
    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(screen.getByLabelText(/vin/i)).toHaveValue(VALID_VIN);
    expect(screen.getByLabelText(/mileage/i)).toHaveValue(35000);
  });

  it('validates downPayment bounds on Step 2', async () => {
    const user = userEvent.setup();
    render(<FinancingWizard />);

    await user.type(screen.getByLabelText(/vin/i), VALID_VIN);
    await user.type(screen.getByLabelText(/mileage/i), '20000');
    await user.click(screen.getByRole('button', { name: /next/i }));

    const downPaymentInput = screen.getByLabelText(/down payment/i);
    await user.clear(downPaymentInput);
    await user.type(downPaymentInput, String(api.VEHICLE_PRICE));
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Should stay on Step 2 and show an inline error
    expect(screen.getByLabelText(/down payment/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /submit application/i })).not.toBeInTheDocument();
  });

  it('handles loading, error + retry, and success + start over on Step 3', async () => {
    const user = userEvent.setup();
    let resolveSecond!: (value: { applicationId: string }) => void;

    const spy = vi
      .spyOn(api, 'submitApplication')
      .mockRejectedValueOnce(new Error('Network error: Unable to submit application. Please retry.'))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve;
          })
      );

    render(<FinancingWizard />);

    // Step 1
    await user.type(screen.getByLabelText(/vin/i), VALID_VIN);
    await user.type(screen.getByLabelText(/mileage/i), '15000');
    await user.selectOptions(screen.getByLabelText(/condition/i), 'fair');
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Step 2
    const downPaymentInput = screen.getByLabelText(/down payment/i);
    await user.clear(downPaymentInput);
    await user.type(downPaymentInput, '3500');
    await user.selectOptions(screen.getByLabelText(/term/i), '60');
    await user.selectOptions(screen.getByLabelText(/credit tier/i), 'good');
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Step 3: summary visible
    expect(screen.getByText(new RegExp(VALID_VIN))).toBeInTheDocument();

    // First submit -> fails
    await user.click(screen.getByRole('button', { name: /submit application/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i);

    // Retry -> stays disabled while loading
    await user.click(screen.getByRole('button', { name: /retry/i }));
    const submitBtn = screen.queryByRole('button', { name: /submit/i });
    if (submitBtn) {
      expect(submitBtn).toBeDisabled();
    }
    expect(spy).toHaveBeenCalledTimes(2);

    // Resolve second attempt -> confirmation screen
    resolveSecond({ applicationId: 'CVN-ABC123' });
    await waitFor(() => {
      expect(screen.getByText(/CVN-ABC123/)).toBeInTheDocument();
    });

    // Start Over -> back to Step 1 with reset state
    await user.click(screen.getByRole('button', { name: /start over/i }));
    expect(screen.getByLabelText(/vin/i)).toHaveValue('');
  });
});
