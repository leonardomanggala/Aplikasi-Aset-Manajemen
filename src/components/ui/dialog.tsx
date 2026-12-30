import * as React from 'react';
import { cn } from '../../lib/utils';

interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean;
}

function Dialog({ open = true, className, ...props }: DialogProps) {
  if (!open) return null;
  return <div data-slot="dialog" className={cn('fixed inset-0 z-50', className)} {...props} />;
}

const DialogOverlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="dialog-overlay" className={cn('absolute inset-0 bg-slate-950/50 backdrop-blur-sm', className)} {...props} />
));
DialogOverlay.displayName = 'DialogOverlay';

const DialogContent = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => (
  <section ref={ref} role="dialog" aria-modal="true" tabIndex={-1} data-slot="dialog-content" className={cn('relative z-10 mx-auto mt-20 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)} {...props} />
));
DialogContent.displayName = 'DialogContent';

const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(({ className, ...props }, ref) => (
  <h2 ref={ref} data-slot="dialog-title" className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props} />
));
DialogTitle.displayName = 'DialogTitle';

export { Dialog, DialogOverlay, DialogContent, DialogTitle };
