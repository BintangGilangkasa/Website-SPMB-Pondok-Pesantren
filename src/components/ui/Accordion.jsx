import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Accordion({
  items = [],
  variant = 'portal',
  allowMultiple = false,
  className = '',
}) {
  const baseId = useId();
  const [openKeys, setOpenKeys] = useState([]);

  const isLanding = variant === 'landing';

  const toggleItem = (key) => {
    setOpenKeys((current) => {
      const isOpen = current.includes(key);
      if (allowMultiple) {
        return isOpen ? current.filter((item) => item !== key) : [...current, key];
      }
      return isOpen ? [] : [key];
    });
  };

  return (
    <div className={`${isLanding ? 'space-y-3' : 'space-y-2'} ${className}`.trim()}>
      {items.map((item, index) => {
        const key = item.id ?? item.title ?? item.question ?? index;
        const isOpen = openKeys.includes(key);
        const contentId = `${baseId}-panel-${index}`;
        const title = item.title ?? item.question;
        const content = item.content ?? item.answer;

        return (
          <article
            key={key}
            className={
              isLanding
                ? 'overflow-hidden rounded-2xl border border-landing-border bg-landing-surface shadow-sm'
                : 'overflow-hidden rounded-xl border border-landing-border bg-white'
            }
          >
            <button
              type="button"
              onClick={() => toggleItem(key)}
              aria-expanded={isOpen}
              aria-controls={contentId}
              className={`flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-landing-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-landing-brand ${
                isLanding
                  ? 'min-h-14 px-5 py-4 hover:bg-landing-brand-soft/60'
                  : 'min-h-12 px-4 py-3 hover:bg-landing-paper'
              }`}
            >
              <span>{title}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-landing-brand transition-transform duration-200 motion-reduce:transition-none ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <div
              id={contentId}
              hidden={!isOpen}
              className={`border-t border-landing-border text-sm leading-relaxed text-landing-muted [&_p]:m-0 ${
                isLanding ? 'px-5 py-4' : 'px-4 py-3 leading-6'
              }`}
            >
              {typeof content === 'string' ? <p>{content}</p> : content}
            </div>
          </article>
        );
      })}
    </div>
  );
}
