import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FinancingModal } from './FinancingModal';

/**
 * TASK 2B (React Testing Library):
 * Write tests using `screen` and `userEvent` (no CSS selectors or implementation details):
 * 1. Clicking "Calculate Your Financing" opens the dialog with heading "Financing for 2022 Toyota Camry".
 * 2. Typing a new down payment (e.g. clearing and typing 4990 on a $24,990 car) updates the estimated monthly payment.
 * 3. Pressing Escape closes the dialog and returns focus to the "Calculate Your Financing" button.
 */
describe('FinancingModal', () => {
  it('opens the modal, updates the estimate when down payment changes, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<FinancingModal vehicleName="2022 Toyota Camry" price={24990} />);

    // TODO: Replace this placeholder assertion with your RTL test!
    void user;
    void screen;
    expect(true).toBe(false);
  });
});
