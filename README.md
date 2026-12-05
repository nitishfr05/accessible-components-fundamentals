# Accessible Components Fundamentals

Hand-built accessible React + TypeScript components implemented against the [W3C ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/patterns/), paired with a source-level comparison against **shadcn/ui** (`@base-ui/react`).

## Project Structure

```text
.
├── NOTES.md                                      # Concrete gaps found comparing scratch components vs. shadcn/ui
├── README.md
└── playground/                                   # Vite + React + TypeScript playground
    └── src/
        ├── App.tsx                               # Interactive keyboard-testing playground
        └── components/
            ├── scratch/                          # Zero-library accessible components
            │   ├── ModalDialog.tsx               # role="dialog", aria-modal, focus trap, Escape, focus return
            │   ├── Tabs.tsx                      # Roving tabindex, Arrow/Home/End keys, auto/manual modes
            │   ├── Disclosure.tsx                # Native <button>, aria-expanded, aria-controls, hidden panel
            │   ├── scratch.css                   # High-contrast :focus-visible styling
            │   └── __tests__/
            │       └── scratch.test.tsx          # Automated keyboard-only tests (Vitest + user-event)
            └── ui/                               # Generated shadcn/ui components for source review
                ├── button.tsx
                ├── dialog.tsx
                └── tabs.tsx
```

## Components & Keyboard Behavior

| Component | W3C APG Pattern | Keyboard & Focus Behavior |
| --- | --- | --- |
| [`ModalDialog`](playground/src/components/scratch/ModalDialog.tsx) | Dialog (Modal) | Moves focus inside on open, traps `Tab` / `Shift+Tab`, closes on `Escape`, restores focus to the trigger on close |
| [`Tabs`](playground/src/components/scratch/Tabs.tsx) | Tabs | Roving `tabIndex` (`0` / `-1`), `ArrowLeft`/`ArrowRight` (or `ArrowUp`/`ArrowDown` when vertical), `Home`/`End`, skips disabled tabs, supports `automatic` and `manual` activation |
| [`Disclosure`](playground/src/components/scratch/Disclosure.tsx) | Disclosure (Show/Hide) | Native `<button type="button">` toggling `aria-expanded` and panel `hidden` state via `Enter` and `Space` |

## Getting Started

```bash
cd playground
npm install
npm run dev
```

## Verification Commands

Run from inside `playground/`:

```bash
npm test       # Runs Vitest keyboard-only accessibility tests
npm run build  # Runs strict TypeScript check (tsc -b) and Vite production build
npm run lint   # Runs oxlint
```

## Key Takeaways

See [`NOTES.md`](NOTES.md) for a detailed comparison between the scratch components and shadcn/ui's generated `dialog.tsx` and `tabs.tsx` (covering background `inert`/`aria-hidden` isolation, nested dialog stacking, computed visibility checks, exit-animation presence, RTL arrow navigation, and compound component APIs).
