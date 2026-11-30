import React from 'react';
import { Button, Card, CardContent, CardFooter } from '@/components/ui';
import { ArrowRight, BookAlert } from 'lucide-react';

export default function MetricCard({ title, value, desc, actionText, actionIcon, onClick }) {
  return (
    <Card className="flex flex-col justify-between transition-colors hover:border-primary-super-admin/40">
      <CardContent className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-muted-super-admin uppercase font-sans">
              {title}
            </span>
            <span className="w-6 h-6 rounded-full bg-surface-super-admin border border-border-super-admin flex items-center justify-center text-[10px] text-muted-super-admin">
              <BookAlert className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-3xl font-semibold text-ink-super-admin mb-1">
            {value}
          </div>
          <p className="text-[11px] text-muted-super-admin leading-snug">
            {desc}
          </p>
        </div>
      </CardContent>
      {actionText && (
        <CardFooter className="justify-start border-t-0 bg-transparent px-5 pt-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClick}
            disabled={!onClick}
            className="min-h-9 px-0 text-primary-super-admin disabled:cursor-default disabled:opacity-100"
          >
            {actionText}
            {actionIcon || <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
