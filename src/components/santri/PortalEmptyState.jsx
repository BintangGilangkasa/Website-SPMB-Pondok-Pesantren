import { Link } from 'react-router-dom';
import { Button, Card, CardContent } from '@/components/ui';

export default function PortalEmptyState({ title, description, actionLabel, to, onAction }) {
  return (
    <Card className="border-dashed shadow-none">
      <CardContent className="flex flex-col items-start gap-4 p-5 sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-landing-ink">{title}</h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-landing-muted">{description}</p>
        </div>
        {actionLabel && (to ? (
          <Link
            to={to}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-portal-santri px-4 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
          >
            {actionLabel}
          </Link>
        ) : (
          <Button onClick={onAction} className="min-h-11 px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">
            {actionLabel}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
