import { useEffect, useRef, useState } from 'react';

type FinancingModalProps = {
  vehicleName: string;
  price: number;
};

/**
 * TASK 2A (Accessibility):
 * 1. Make sure pressing `Escape` closes the modal.
 * 2. When the modal closes, return keyboard focus to `triggerRef.current`.
 * 3. Ensure the dialog has proper ARIA attributes (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`).
 */
export function FinancingModal({ vehicleName, price }: FinancingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [downPayment, setDownPayment] = useState(2000);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const estimatedMonthly = Math.max(0, Math.round((price - downPayment) / 60));

  useEffect(() => {
    if (!isOpen) return; // this is a guard class
    const onKeyDown = (event: KeyboardEvent) =>  {
      if(event.key === "Escape") handleClose()
    }

    addEventListener("keydown", onKeyDown)

    return () => { 
      removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div>
      <button ref={triggerRef} type="button" onClick={() => setIsOpen(true)}>
        Calculate Your Financing
      </button>

      {isOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="financing-modal-title">
          <h2 id="financing-modal-title">Financing for {vehicleName}</h2>
          <label htmlFor="down-payment">Down Payment ($)</label>
          <input
            id="down-payment"
            type="number"
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value))}
          />
          <p>Estimated: ${estimatedMonthly}/mo for 60 months</p>
          <button type="button" onClick={handleClose}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
