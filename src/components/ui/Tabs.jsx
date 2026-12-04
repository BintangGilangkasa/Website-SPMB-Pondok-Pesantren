import { useRef } from 'react';

const CONTAINER_VARIANTS = {
  underline: 'flex gap-1 overflow-x-auto border-b border-border-super-admin',
  pills: 'flex min-w-0 flex-wrap items-center gap-1.5 rounded-2xl border border-border-super-admin bg-surface-super-admin p-2',
  buttons: 'flex flex-wrap gap-2 border-b border-border-super-admin pb-3',
};

export default function Tabs({
  items,
  tabs,
  value,
  activeTab,
  onChange,
  onTabChange,
  ariaLabel = 'Navigasi tab',
  variant = 'underline',
  fullWidth = false,
  idPrefix = 'tab',
  panelId,
  panelIdPrefix,
  className = '',
}) {
  const tabItems = items || tabs || [];
  const currentValue = value ?? activeTab;
  const handleSelect = onChange || onTabChange;
  const tabRefs = useRef([]);
  const activeIndex = tabItems.findIndex((tab) => tab.id === currentValue);

  const handleKeyDown = (event) => {
    if (!tabItems.length) return;

    const currentIndex = activeIndex >= 0 ? activeIndex : 0;
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabItems.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabItems.length) % tabItems.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabItems.length - 1;
    else return;

    event.preventDefault();
    const nextTab = tabItems[nextIndex];
    handleSelect?.(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  const getTabClassName = (isActive) => {
    if (variant === 'pills') {
      return `inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin ${
        fullWidth ? 'min-w-28 sm:min-w-0 sm:flex-1' : ''
      } ${
        isActive
          ? 'bg-primary-super-admin text-on-emphasis-super-admin'
          : 'text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-ink-super-admin'
      }`;
    }

    if (variant === 'buttons') {
      return `inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri ${
        isActive
          ? 'bg-sidebar-deep-super-admin text-white'
          : 'text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-ink-super-admin'
      }`;
    }

    return `inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-super-admin ${
      isActive
        ? 'border-primary-super-admin text-primary-super-admin'
        : 'border-transparent text-muted-super-admin hover:border-border-super-admin hover:text-ink-super-admin'
    }`;
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`${CONTAINER_VARIANTS[variant] || CONTAINER_VARIANTS.underline} ${className}`.trim()}
    >
      {tabItems.map(({ id, label, icon: Icon }, index) => {
        const isActive = currentValue === id;
        const controls = panelId || (panelIdPrefix ? `${panelIdPrefix}-${id}` : undefined);

        return (
          <button
            key={id}
            ref={(element) => { tabRefs.current[index] = element; }}
            id={`${idPrefix}-${id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={controls}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleSelect?.(id)}
            className={getTabClassName(isActive).trim()}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
