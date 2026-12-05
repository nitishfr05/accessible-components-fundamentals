import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import './scratch.css';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  /** Ordered list of tabs and their panel content. */
  items: readonly TabItem[];
  /** Accessible label for the tablist. */
  ariaLabel: string;
  /** Initial active tab id when uncontrolled. */
  defaultActiveId?: string;
  /** Controlled active tab id. */
  activeId?: string;
  /** Called when the active tab changes. */
  onActiveChange?: (id: string) => void;
  /**
   * 'automatic': arrow keys move focus and immediately activate the tab (APG default).
   * 'manual': arrow keys move focus; Enter or Space activates the focused tab.
   */
  activationMode?: 'automatic' | 'manual';
  /** Orientation of the tablist. Defaults to 'horizontal'. */
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Accessible Tabs implemented from scratch against the W3C ARIA APG Tabs pattern.
 * - role="tablist", role="tab", role="tabpanel"
 * - Roving tabindex (active tab tabIndex=0, others -1)
 * - ArrowLeft/ArrowRight (or ArrowUp/ArrowDown for vertical), Home, End navigation
 * - Supports automatic and manual activation modes
 */
export function Tabs({
  items,
  ariaLabel,
  defaultActiveId,
  activeId: controlledActiveId,
  onActiveChange,
  activationMode = 'automatic',
  orientation = 'horizontal',
}: TabsProps) {
  const baseId = useId();
  const firstEnabledId = items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? '';
  const [uncontrolledId, setUncontrolledId] = useState<string>(defaultActiveId ?? firstEnabledId);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeId = controlledActiveId ?? uncontrolledId;

  const setActiveTab = (id: string) => {
    if (controlledActiveId === undefined) {
      setUncontrolledId(id);
    }
    onActiveChange?.(id);
  };

  const enabledIndices = items
    .map((item, idx) => (!item.disabled ? idx : -1))
    .filter((idx) => idx !== -1);

  const moveFocusToIndex = (targetIndex: number) => {
    const targetItem = items[targetIndex];
    if (!targetItem) return;
    tabRefs.current[targetItem.id]?.focus();
    if (activationMode === 'automatic') {
      setActiveTab(targetItem.id);
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (enabledIndices.length === 0) return;

    const currentEnabledPos = enabledIndices.indexOf(currentIndex);
    const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';

    if (event.key === nextKey) {
      event.preventDefault();
      const nextPos = (currentEnabledPos + 1) % enabledIndices.length;
      moveFocusToIndex(enabledIndices[nextPos]);
      return;
    }

    if (event.key === prevKey) {
      event.preventDefault();
      const prevPos = (currentEnabledPos - 1 + enabledIndices.length) % enabledIndices.length;
      moveFocusToIndex(enabledIndices[prevPos]);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      moveFocusToIndex(enabledIndices[0]);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      moveFocusToIndex(enabledIndices[enabledIndices.length - 1]);
      return;
    }

    if (activationMode === 'manual' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      const currentItem = items[currentIndex];
      if (currentItem && !currentItem.disabled) {
        setActiveTab(currentItem.id);
      }
    }
  };

  return (
    <div className={`scratch-tabs ${orientation === 'vertical' ? 'scratch-tabs--vertical' : ''}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        className="scratch-tablist"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeId;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className={`scratch-tab ${isSelected ? 'scratch-tab--active' : ''}`}
              onClick={() => {
                if (!item.disabled) {
                  setActiveTab(item.id);
                }
              }}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="scratch-tab-panels">
        {items.map((item) => {
          const isSelected = item.id === activeId;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <div
              key={item.id}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              tabIndex={0}
              hidden={!isSelected}
              className="scratch-tabpanel"
            >
              {item.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
