import type { Condition } from '../api/financingApi';
import { useState } from 'react';

/**
 * TASK 3: 3-Step Financing & Trade-In Wizard
 *
 * Step 1 — Trade-In Vehicle:
 *   - Inputs: vin (17 alphanumeric chars), mileage (positive number), condition ('excellent' | 'good' | 'fair')
 *   - Clicking "Next" validates only Step 1 fields and shows inline errors if invalid.
 *
 * Step 2 — Financing Terms:
 *   - Inputs: downPayment (>= 0 and < VEHICLE_PRICE), termMonths (36 | 48 | 60 | 72), creditTier ('excellent' | 'good' | 'fair')
 *   - Live estimated monthly payment computed during render (no useEffect).
 *   - "Back" button returns to Step 1 preserving all entered values; "Next" validates Step 2 and advances.
 *
 * Step 3 — Review & Submit:
 *   - Summary of Step 1, Step 2, and estimated monthly payment.
 *   - "Submit Application" calls `submitApplication(payload)`:
 *       * Loading: disables submit button to prevent duplicate submissions.
 *       * Error: inline error banner with "Retry" button (preserves form state).
 *       * Success: confirmation screen with `applicationId` and "Start Over" button.
 */
export type FormData = { 
  vin?: string,
  mileage?: number,
  condition?: Condition,
  downPayment?: number,

}
export function FinancingWizard() {
  const [currentStep, setCurrentStep ] = useState<0|1|2>
  const [formData, setFormData] = 

  return (
    <form className='container'>
      <input type="text" name="VIN" id="vin"/>
      <input type="number" name="mileage" />
      <select id="condition" name="condition">
        <option value="excellent">excellent</option>
        <option value="good">good</option>
        <option value="fair">fair</option>
      </select>
    </form>
  )
}

export function FinancingTerms() { 

}

export function ReviewSubmit() { 

}
export function ValidateInputs({formData}) {

}