# Accessibility & Implementation Notes: Scratch vs. shadcn/ui

After building the **Modal Dialog**, **Tabs**, and **Disclosure** components from scratch against the [W3C ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/patterns/), I initialized **shadcn/ui** (`shadcn@4.24.1`) in `playground/` and added its `dialog` and `tabs` components (`playground/src/components/ui/dialog.tsx` and `playground/src/components/ui/tabs.tsx`, backed by `@base-ui/react`).

Reading the generated shadcn/ui source alongside `@base-ui/react` exposed several concrete gaps in my from-scratch implementations.

---

## 1. Modal Dialog: Background Isolation, Focus Guards, and Stacking

My scratch implementation ([`ModalDialog.tsx`](playground/src/components/scratch/ModalDialog.tsx)) implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `Escape` closing, `Tab`/`Shift+Tab` wrapping, and focus restoration on unmount. Comparing it to shadcn's [`dialog.tsx`](playground/src/components/ui/dialog.tsx) (`@base-ui/react/dialog`) revealed four concrete gaps:

1. **Background `inert` / `aria-hidden` isolation & focus guards**
   - **My version:** Only sets `aria-modal="true"` and intercepts `Tab` on `document`. Screen readers using browse/virtual-cursor mode (arrow keys) on browsers with partial `aria-modal` support can still escape into background DOM nodes, and programmatic focus changes or browser-chrome `Tab` cycles can leave the dialog.
   - **shadcn / Base UI:** `DialogPrimitive.Root` + `DialogPrimitive.Portal` + `DialogPrimitive.Popup` manage background inertness/suppression and use focus-guard sentinels so focus cannot leak outside the modal layer even outside `Tab` keydowns.

2. **Nested / stacked dialog coordination**
   - **My version:** Attaches a global `document.addEventListener('keydown', ...)` listener and mutates `document.body.style.overflow = 'hidden'` directly. If a second dialog opens on top of the first, pressing `Escape` triggers both listeners, and closing the inner dialog resets `overflow` while the outer dialog is still open.
   - **shadcn / Base UI:** Maintains a popup/overlay stack so `Escape` and outside-click dismissal target only the topmost dialog, and scroll locking / focus restoration unwind in LIFO order.

3. **Computed visibility in focusable-element queries**
   - **My version:** `getFocusableElements()` queries `FOCUSABLE_SELECTOR` and only checks inline `el.style.display === 'none'` and `el.style.visibility === 'hidden'`. An element hidden via a CSS class, a `hidden` attribute on an ancestor, or `display: none` in a stylesheet would still be treated as focusable, breaking `Tab` wrapping at the boundary.
   - **shadcn / Base UI:** Uses full tabbable/visibility checks and focus-guard boundaries rather than relying on inline-style heuristics.

4. **Exit animations & scroll-lock layout shift**
   - **My version:** Immediately returns `null` when `isOpen` becomes `false` (preventing exit transitions) and sets `overflow: hidden` without compensating for scrollbar width.
   - **shadcn / Base UI:** `DialogOverlay` and `DialogContent` expose `data-open` / `data-closed` attributes (`data-open:animate-in`, `data-closed:animate-out`) coordinated with presence unmounting so animations complete before DOM removal and focus return.

---

## 2. Tabs: RTL Support, Composable API, and Panel Lifecycle

My scratch implementation ([`Tabs.tsx`](playground/src/components/scratch/Tabs.tsx)) implements `role="tablist"`, `role="tab"`, `role="tabpanel"`, roving `tabIndex`, `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` navigation, disabled-tab skipping, and both `automatic` and `manual` activation modes. Comparing it to shadcn's [`tabs.tsx`](playground/src/components/ui/tabs.tsx) (`@base-ui/react/tabs`) revealed three concrete gaps:

1. **Right-to-Left (RTL) keyboard directionality**
   - **My version:** Hardcodes `ArrowRight` as next and `ArrowLeft` as previous when `orientation === 'horizontal'`. In an RTL (`dir="rtl"`) layout, arrow navigation is inverted relative to visual order.
   - **shadcn / Base UI:** `TabsPrimitive.Root` / `TabsPrimitive.List` handle text directionality automatically so horizontal arrow keys match visual tab order.

2. **Composable compound component API vs. rigid `items[]` prop**
   - **My version:** Accepts a flat `items: readonly TabItem[]` prop, which couples tab triggers and panels into a single component and makes custom layouts (e.g., placing an action button beside `TabsList` or wrapping triggers) awkward.
   - **shadcn / Base UI:** Splits `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent` into composable primitives linked by React context, exposing `data-slot`, `data-orientation`, `data-variant`, and `data-active` hooks for styling without prop drilling.

3. **Panel mounting & disabled-tab focusability options**
   - **My version:** Always renders all panels with `hidden={!isSelected}` and uses native `disabled` on disabled tabs (removing them from the accessibility focus order completely).
   - **shadcn / Base UI:** Supports `keepMounted` / lazy mounting on `TabsPrimitive.Panel` and `aria-disabled` / `focusableWhenDisabled` semantics on `TabsPrimitive.Tab`, allowing screen-reader users to discover disabled tabs if desired.

---

## 3. Disclosure Summary

[`Disclosure.tsx`](playground/src/components/scratch/Disclosure.tsx) is the simplest of the three patterns: a native `<button type="button">` with `aria-expanded`, `aria-controls`, and a `hidden` target region. Using a native `<button>` gives `Enter` and `Space` activation for free without custom `keydown` handlers, and keeping the panel in the DOM with `hidden={!isOpen}` ensures `aria-controls` never points to a dangling ID.

---

## Verification

- **TypeScript:** `tsc -b` compiles with `"strict": true` and `"noImplicitAny": true`, with zero `any` types in component props.
- **Automated Keyboard-Only Tests:** `vitest` + `@testing-library/user-event` tests in [`scratch.test.tsx`](playground/src/components/scratch/__tests__/scratch.test.tsx) verify `ModalDialog` focus trapping and focus return, `Tabs` arrow/Home/End navigation (automatic and manual modes), and `Disclosure` `Enter`/`Space` toggling.
