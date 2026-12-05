import { useRef, useState } from 'react';
import { Disclosure } from './components/scratch/Disclosure';
import { ModalDialog } from './components/scratch/ModalDialog';
import { Tabs, type TabItem } from './components/scratch/Tabs';
import './App.css';

const TAB_ITEMS: readonly TabItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    content: (
      <div>
        <h3>Keyboard-First Architecture</h3>
        <p>
          This tablist uses roving <code>tabIndex</code> so <code>Tab</code> enters the active tab
          once, and <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> /{' '}
          <code>End</code> cycle between tabs.
        </p>
      </div>
    ),
  },
  {
    id: 'aria',
    label: 'ARIA Contract',
    content: (
      <div>
        <h3>Semantic Linkages</h3>
        <p>
          Each <code>role="tab"</code> sets <code>aria-selected</code> and{' '}
          <code>aria-controls</code> pointing to its matching <code>role="tabpanel"</code>, which
          in turn references the tab via <code>aria-labelledby</code>.
        </p>
      </div>
    ),
  },
  {
    id: 'disabled',
    label: 'Disabled Tab',
    disabled: true,
    content: <p>Disabled content is skipped during keyboard navigation.</p>,
  },
  {
    id: 'manual',
    label: 'Testing Notes',
    content: (
      <div>
        <h3>Keyboard-Only Checklist</h3>
        <p>
          Press <code>Tab</code> from the active tab to jump directly into this panel, or press{' '}
          <code>ArrowLeft</code> to return to the ARIA Contract tab.
        </p>
      </div>
    ),
  },
];

export function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savedName, setSavedName] = useState('Ada Lovelace');
  const [draftName, setDraftName] = useState(savedName);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const openModal = () => {
    setDraftName(savedName);
    setIsModalOpen(true);
  };

  return (
    <div className="playground-shell">
      <header className="playground-header">
        <p className="playground-eyebrow">Foundations · W3C ARIA APG Playground</p>
        <h1>Accessible Components from Scratch</h1>
        <p className="playground-subtitle">
          Three hand-built React + TypeScript components (Modal Dialog, Tabs, Disclosure) verified
          for keyboard-only operation, focus trapping, and ARIA semantics.
        </p>
      </header>

      <main className="playground-grid">
        <section className="playground-card" aria-labelledby="modal-section-heading">
          <div className="card-header">
            <h2 id="modal-section-heading">1. Modal Dialog</h2>
            <span className="badge">role=&quot;dialog&quot; · aria-modal=&quot;true&quot;</span>
          </div>
          <p className="card-desc">
            Traps <code>Tab</code> / <code>Shift+Tab</code> inside the dialog, closes on{' '}
            <code>Escape</code>, and returns focus to the trigger button on close.
          </p>
          <div className="card-demo-row">
            <button type="button" className="btn-primary" onClick={openModal}>
              Edit Profile ({savedName})
            </button>
          </div>

          <ModalDialog
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Edit Profile"
            description="Update your display name. Press Escape or Cancel to discard changes."
            initialFocusRef={nameInputRef}
          >
            <form
              className="modal-form"
              onSubmit={(event) => {
                event.preventDefault();
                setSavedName(draftName.trim() || savedName);
                setIsModalOpen(false);
              }}
            >
              <label htmlFor="profile-name-input" className="form-label">
                Display name
              </label>
              <input
                ref={nameInputRef}
                id="profile-name-input"
                type="text"
                className="form-input"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save changes
                </button>
              </div>
            </form>
          </ModalDialog>
        </section>

        <section className="playground-card" aria-labelledby="tabs-section-heading">
          <div className="card-header">
            <h2 id="tabs-section-heading">2. Tabs</h2>
            <span className="badge">Roving tabindex · Arrow keys</span>
          </div>
          <p className="card-desc">
            Supports <code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>, and{' '}
            <code>End</code> while skipping disabled tabs.
          </p>
          <Tabs items={TAB_ITEMS} ariaLabel="Accessibility architecture details" />
        </section>

        <section className="playground-card" aria-labelledby="disclosure-section-heading">
          <div className="card-header">
            <h2 id="disclosure-section-heading">3. Disclosure</h2>
            <span className="badge">aria-expanded · aria-controls</span>
          </div>
          <p className="card-desc">
            Native <code>&lt;button&gt;</code> toggle supporting <code>Enter</code> and{' '}
            <code>Space</code> with linked panel visibility.
          </p>
          <div className="disclosure-stack">
            <Disclosure label="Why build without a component library first?">
              <p>
                AI assistants and UI libraries hide focus traps, portal stacking, inert background
                handling, and roving tabindex behind abstractions. Building from scratch reveals
                every edge case you need to audit during code review.
              </p>
            </Disclosure>
            <Disclosure label="Keyboard verification checklist" defaultOpen>
              <ul>
                <li>Tab reaches every interactive control in logical DOM order.</li>
                <li>Enter and Space activate buttons and disclosures reliably.</li>
                <li>Modal traps focus and restores it to the exact trigger on close.</li>
              </ul>
            </Disclosure>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
