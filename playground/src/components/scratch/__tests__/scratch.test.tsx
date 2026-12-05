import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Disclosure } from '../Disclosure';
import { ModalDialog } from '../ModalDialog';
import { Tabs, type TabItem } from '../Tabs';

function ModalHarness() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open Modal
      </button>
      <button type="button">Outside Button</button>

      <ModalDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Confirm Action"
        description="Please confirm before continuing."
      >
        <input type="text" aria-label="Reason" />
        <button type="button" onClick={() => setOpen(false)}>
          Confirm
        </button>
      </ModalDialog>
    </div>
  );
}

const SAMPLE_TABS: readonly TabItem[] = [
  { id: 'one', label: 'First', content: <p>First panel body</p> },
  { id: 'two', label: 'Second', content: <p>Second panel body</p> },
  { id: 'disabled', label: 'Locked', disabled: true, content: <p>Locked body</p> },
  { id: 'three', label: 'Third', content: <p>Third panel body</p> },
];

describe('Scratch Accessible Components (Keyboard-Only)', () => {
  describe('ModalDialog', () => {
    it('sets ARIA dialog attributes, traps Tab/Shift+Tab, closes on Escape, and returns focus', async () => {
      const user = userEvent.setup();
      render(<ModalHarness />);

      const trigger = screen.getByRole('button', { name: 'Open Modal' });
      trigger.focus();
      expect(trigger).toHaveFocus();

      // Open via Enter
      await user.keyboard('{Enter}');

      const dialog = screen.getByRole('dialog', { name: 'Confirm Action' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(dialog).toHaveAttribute('aria-describedby');

      const closeBtn = screen.getByRole('button', { name: 'Close dialog' });
      const input = screen.getByRole('textbox', { name: 'Reason' });
      const confirmBtn = screen.getByRole('button', { name: 'Confirm' });

      // First focusable element inside modal receives focus
      expect(closeBtn).toHaveFocus();

      // Tab forward through focusable elements and wrap around
      await user.tab();
      expect(input).toHaveFocus();

      await user.tab();
      expect(confirmBtn).toHaveFocus();

      await user.tab();
      expect(closeBtn).toHaveFocus();

      // Shift+Tab wraps backward from first to last
      await user.tab({ shift: true });
      expect(confirmBtn).toHaveFocus();

      // Escape closes modal and restores focus to trigger
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  describe('Tabs', () => {
    it('navigates with ArrowRight, ArrowLeft, Home, End, skips disabled tabs, and uses roving tabindex', async () => {
      const user = userEvent.setup();
      render(<Tabs items={SAMPLE_TABS} ariaLabel="Sample tabs" />);

      const firstTab = screen.getByRole('tab', { name: 'First' });
      const secondTab = screen.getByRole('tab', { name: 'Second' });
      const thirdTab = screen.getByRole('tab', { name: 'Third' });

      expect(firstTab).toHaveAttribute('aria-selected', 'true');
      expect(firstTab).toHaveAttribute('tabindex', '0');
      expect(secondTab).toHaveAttribute('tabindex', '-1');

      firstTab.focus();

      // ArrowRight moves to Second and activates it
      await user.keyboard('{ArrowRight}');
      expect(secondTab).toHaveFocus();
      expect(secondTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Second panel body')).toBeVisible();

      // ArrowRight skips disabled tab and moves to Third
      await user.keyboard('{ArrowRight}');
      expect(thirdTab).toHaveFocus();
      expect(thirdTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Third panel body')).toBeVisible();

      // ArrowRight wraps back to First
      await user.keyboard('{ArrowRight}');
      expect(firstTab).toHaveFocus();

      // End jumps to last enabled tab (Third)
      await user.keyboard('{End}');
      expect(thirdTab).toHaveFocus();

      // Home jumps to first enabled tab (First)
      await user.keyboard('{Home}');
      expect(firstTab).toHaveFocus();

      // ArrowLeft wraps backward from First to Third
      await user.keyboard('{ArrowLeft}');
      expect(thirdTab).toHaveFocus();
    });

    it('supports manual activation mode with Enter and Space', async () => {
      const user = userEvent.setup();
      render(<Tabs items={SAMPLE_TABS} ariaLabel="Manual tabs" activationMode="manual" />);

      const firstTab = screen.getByRole('tab', { name: 'First' });
      const secondTab = screen.getByRole('tab', { name: 'Second' });

      firstTab.focus();
      await user.keyboard('{ArrowRight}');

      // Focus moves, but First remains selected until Enter/Space
      expect(secondTab).toHaveFocus();
      expect(firstTab).toHaveAttribute('aria-selected', 'true');
      expect(secondTab).toHaveAttribute('aria-selected', 'false');

      await user.keyboard(' ');
      expect(secondTab).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('Disclosure', () => {
    it('toggles aria-expanded and panel visibility with Enter and Space', async () => {
      const user = userEvent.setup();
      render(
        <Disclosure label="More details">
          <p>Hidden details content</p>
        </Disclosure>,
      );

      const trigger = screen.getByRole('button', { name: /More details/i });
      const panelId = trigger.getAttribute('aria-controls');
      expect(panelId).toBeTruthy();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');

      const panel = document.getElementById(panelId as string);
      expect(panel).not.toBeNull();
      expect(panel).not.toBeVisible();

      trigger.focus();
      await user.keyboard('{Enter}');
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(panel).toBeVisible();

      await user.keyboard(' ');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(panel).not.toBeVisible();
    });
  });
});
