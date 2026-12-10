import { ArrowRight, Loader2 } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type PortalTone = 'club' | 'brand'
export type ButtonSize = 'md' | 'lg'

interface BaseButtonProps {
  variant?: ButtonVariant
  portal?: PortalTone
  size?: ButtonSize
  withArrow?: boolean
  loading?: boolean
  className?: string
  children: ReactNode
}

function getButtonClasses(
  variant: ButtonVariant,
  _portal: PortalTone,
  size: ButtonSize,
  className?: string,
): string {
  const base =
    'group inline-flex items-center justify-center gap-2 rounded-lg font-sf-rounded font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none'

  const sizeClasses =
    size === 'lg'
      ? 'min-h-[46px] px-5 py-2.5 text-[15px]'
      : 'min-h-[40px] px-4 py-2 text-sm'

  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] active:bg-[#1E40AF]',
    secondary:
      'bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
    ghost: 'bg-transparent !px-0 text-[#475569] hover:text-[#0F172A]',
  }

  return cn(base, sizeClasses, variantClasses[variant], className)
}

type NativeButtonProps = BaseButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>

export function Button({
  variant = 'primary',
  portal = 'club',
  size = 'md',
  withArrow = false,
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: NativeButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={getButtonClasses(variant, portal, size, className)}
      {...rest}
    >
      {loading && (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      )}
      <span className={variant === 'ghost' ? 'cf-link-underline' : undefined}>
        {children}
      </span>
      {withArrow && !loading && (
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </button>
  )
}

type RouterLinkButtonProps = BaseButtonProps &
  Omit<LinkProps, 'children' | 'className'>

export function LinkButton({
  variant = 'primary',
  portal = 'club',
  size = 'md',
  withArrow = false,
  className,
  children,
  ...rest
}: RouterLinkButtonProps) {
  return (
    <Link
      className={getButtonClasses(variant, portal, size, className)}
      {...rest}
    >
      <span className={variant === 'ghost' ? 'cf-link-underline' : undefined}>
        {children}
      </span>
      {withArrow && (
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </Link>
  )
}

type AnchorButtonProps = BaseButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className'>

export function AnchorButton({
  variant = 'primary',
  portal = 'club',
  size = 'md',
  withArrow = false,
  className,
  children,
  ...rest
}: AnchorButtonProps) {
  return (
    <a
      className={getButtonClasses(variant, portal, size, className)}
      {...rest}
    >
      <span className={variant === 'ghost' ? 'cf-link-underline' : undefined}>
        {children}
      </span>
      {withArrow && (
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </a>
  )
}
