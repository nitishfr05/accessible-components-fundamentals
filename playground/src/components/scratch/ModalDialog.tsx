import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import './scratch.css';

export interface ModalDialogProps {
  /** Controls whether the modal dialog is open. */
  isOpen: boolean;
  /** Called when the user requests to close the dialog (Escape, close button, or backdrop). */
  onClose: () => void;
  /** Visible heading text used as the dialog's accessible name via aria-labelledby. */
  title: string;
  /** Optional subtitle/description linked via aria-describedby. */
  description?: string;
  /** Dialog body content. */
  children: ReactNode;
  /** Optional ref to an element inside the dialog that should receive initial focus. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Whether clicking the backdrop closes the dialog. Defaults to true. */
  closeOnBackdropClick?: boolean;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled')) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.style.display === 'none' || el.style.visibility === 'hidden') return false;
    return true;
  });
}

/**
 * Accessible Modal Dialog implemented from scratch against the W3C ARIA APG Dialog (Modal) pattern.
 * - role="dialog" and aria-modal="true"
 * - aria-labelledby / aria-describedby
 * - Traps Tab and Shift+Tab inside the dialog
 * - Closes on Escape and restores focus to the trigger element on close
 */
export function ModalDialog({
  isOpen,
  onClose,
  title,
  description,
  children,
  initialFocusRef,
  closeOnBackdropClick = true,
}: ModalDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialogEl = dialogRef.current;
    if (dialogEl) {
      if (initialFocusRef?.current && dialogEl.contains(initialFocusRef.current)) {
        initialFocusRef.current.focus();
      } else {
        const focusables = getFocusableElements(dialogEl);
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          dialogEl.focus();
        }
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusables = getFocusableElements(dialogRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;

      const prev = previousActiveElementRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [isOpen, initialFocusRef]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="scratch-modal-backdrop"
      onMouseDown={(event) => {
        if (closeOnBackdropClick && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="scratch-modal-panel"
      >
        <div className="scratch-modal-header">
          <h2 id={titleId} className="scratch-modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="scratch-modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        {description && (
          <p id={descriptionId} className="scratch-modal-description">
            {description}
          </p>
        )}

        <div className="scratch-modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
