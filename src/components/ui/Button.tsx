import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { useReducedMotion } from '../../hooks/useReducedMotion'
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
  portal: PortalTone,
  size: ButtonSize,
  className?: string,
): string {
  const base =
    'group inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[8px] font-sf-rounded font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none'

  const sizeClasses =
    size === 'lg'
      ? 'min-h-[48px] px-6 py-3 text-base'
      : 'min-h-[44px] px-5 py-2.5 text-sm'

  const variantClasses: Record<ButtonVariant, Record<PortalTone, string>> = {
    primary: {
      club: 'bg-[#E8553D] text-[#101426] hover:bg-[#DC4830] active:bg-[#D13F27]',
      brand: 'bg-[#F2B84B] text-[#101426] hover:bg-[#E7AC3B] active:bg-[#DCA02D]',
    },
    secondary: {
      club: 'bg-transparent border border-[rgba(16,20,38,0.22)] text-[#101426] hover:bg-[#ECE8DF] hover:border-[rgba(16,20,38,0.42)]',
      brand:
        'bg-transparent border border-[rgba(246,244,239,0.24)] text-[#F6F4EF] hover:bg-[#202231] hover:border-[rgba(246,244,239,0.44)]',
    },
    ghost: {
      club: 'bg-transparent !px-0 text-[#101426] hover:text-[#101426]',
      brand: 'bg-transparent !px-0 text-[#F6F4EF] hover:text-[#F6F4EF]',
    },
  }

  return cn(base, sizeClasses, variantClasses[variant][portal], className)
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
  const reduced = useReducedMotion()
  const isDisabled = disabled || loading

  return (
    <motion.div
      className="inline-flex"
      whileHover={reduced || isDisabled ? undefined : { y: -2 }}
      whileTap={reduced || isDisabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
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
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </button>
    </motion.div>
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
  const reduced = useReducedMotion()

  return (
    <motion.div
      className="inline-flex"
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        className={getButtonClasses(variant, portal, size, className)}
        {...rest}
      >
        <span className={variant === 'ghost' ? 'cf-link-underline' : undefined}>
          {children}
        </span>
        {withArrow && (
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </Link>
    </motion.div>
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
  const reduced = useReducedMotion()

  return (
    <motion.div
      className="inline-flex"
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <a
        className={getButtonClasses(variant, portal, size, className)}
        {...rest}
      >
        <span className={variant === 'ghost' ? 'cf-link-underline' : undefined}>
          {children}
        </span>
        {withArrow && (
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </a>
    </motion.div>
  )
}
