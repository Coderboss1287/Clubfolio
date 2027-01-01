import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../lib/cn'

export interface EmptyStateAction {
  label: string
  onClick?: () => void
  to?: string
}

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  tone?: 'neutral' | 'error'
  compact?: boolean
  action?: EmptyStateAction
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  tone = 'neutral',
  compact = false,
  action,
  className,
}: EmptyStateProps) {
  const isError = tone === 'error'

  const buttonClasses = cn(
    'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors',
    isError
      ? 'bg-[#991B1B] text-[#FFFFFF] hover:bg-[#7F1D1D]'
      : 'border border-slate-200 bg-white text-slate-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]',
  )

  const renderAction = () => {
    if (!action) return null
    if (action.to) {
      return (
        <Link to={action.to} className={buttonClasses}>
          {action.label}
        </Link>
      )
    }
    return (
      <button type="button" onClick={action.onClick} className={buttonClasses}>
        {action.label}
      </button>
    )
  }

  if (compact) {
    return (
      <div
        role={isError ? 'alert' : 'status'}
        className={cn(
          'isolate flex min-w-0 flex-col gap-3 rounded-2xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5',
          isError
            ? 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]'
            : 'border-slate-200 bg-white/80 text-slate-900',
          className,
        )}
      >
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <span
            aria-hidden="true"
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              isError
                ? 'bg-[#FEE2E2] text-[#991B1B]'
                : 'bg-slate-100 text-slate-500',
            )}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                'font-sf-display text-sm font-semibold leading-snug',
                isError ? 'text-[#991B1B]' : 'text-slate-900',
              )}
            >
              {title}
            </p>
            <p
              className={cn(
                'cf-wrap-anywhere mt-0.5 font-sf-text text-xs leading-relaxed sm:text-sm',
                isError ? 'text-[#991B1B]/90' : 'text-slate-600',
              )}
            >
              {description}
            </p>
          </div>
        </div>
        {action && <div className="shrink-0">{renderAction()}</div>}
      </div>
    )
  }

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'isolate mx-auto flex w-full min-w-0 flex-col items-center justify-center rounded-2xl border px-5 py-10 text-center sm:px-8 sm:py-12',
        isError
          ? 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]'
          : 'border-slate-200 bg-white/80 text-slate-900',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          isError
            ? 'bg-[#FEE2E2] text-[#991B1B]'
            : 'bg-slate-100 text-slate-500',
        )}
      >
        {icon}
      </span>
      <h2
        className={cn(
          'mt-3.5 font-sf-display text-base font-semibold leading-snug tracking-[-0.015em] sm:text-lg',
          isError ? 'text-[#991B1B]' : 'text-slate-900',
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          'cf-wrap-anywhere mt-1.5 max-w-md font-sf-text text-sm leading-relaxed',
          isError ? 'text-[#991B1B]/90' : 'text-slate-600',
        )}
      >
        {description}
      </p>
      {action && <div className="mt-5">{renderAction()}</div>}
    </div>
  )
}
