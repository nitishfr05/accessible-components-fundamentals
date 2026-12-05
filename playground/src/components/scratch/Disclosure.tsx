import { useId, useState, type ReactNode } from 'react';
import './scratch.css';

export interface DisclosureProps {
  /** Text or node rendered inside the disclosure trigger button. */
  label: ReactNode;
  /** Content revealed when the disclosure is expanded. */
  children: ReactNode;
  /** Initial open state for uncontrolled usage. Defaults to false. */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Called when the open state is toggled. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Accessible Disclosure (Show/Hide) implemented from scratch against the W3C ARIA APG Disclosure pattern.
 * - Native <button type="button"> for Enter/Space activation and button semantics
 * - aria-expanded reflects visibility state
 * - aria-controls links trigger to the controlled region
 * - hidden attribute removes collapsed content from visual & accessibility tree while preserving ID target
 */
export function Disclosure({
  label,
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: DisclosureProps) {
  const triggerId = useId();
  const panelId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const handleToggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div className="scratch-disclosure">
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="scratch-disclosure-trigger"
        onClick={handleToggle}
      >
        <span className="scratch-disclosure-chevron" aria-hidden="true">
          {isOpen ? '▾' : '▸'}
        </span>
        <span>{label}</span>
      </button>

      <div
        id={panelId}
        aria-labelledby={triggerId}
        hidden={!isOpen}
        className="scratch-disclosure-panel"
      >
        {children}
      </div>
    </div>
  );
}
