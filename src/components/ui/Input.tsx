import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'
import type { PortalTone } from './Button'

interface FieldChromeProps {
  id: string
  label: string
  required?: boolean
  helperText?: string
  error?: string
  portal?: PortalTone
  children: React.ReactNode
}

function FieldChrome({
  id,
  label,
  required,
  helperText,
  error,
  portal = 'club',
  children,
}: FieldChromeProps) {
  const isLight = portal === 'club'
  const labelColor = isLight ? 'text-[#101426]' : 'text-[#F6F4EF]'
  const helperColor = isLight ? 'text-[#4A4E62]' : 'text-[#B5B3AC]'
  const errorColor = isLight ? 'text-[#B82A1B]' : 'text-[#FF8E7E]'

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn('text-sm font-medium tracking-[-0.005em]', labelColor)}
      >
        {label}
        {required && (
          <span
            className={cn('ml-1', isLight ? 'text-[#B82A1B]' : 'text-[#F2B84B]')}
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      {children}

      {helperText && !error && (
        <p id={`${id}-helper`} className={cn('text-xs leading-relaxed', helperColor)}>
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className={cn('text-xs font-medium leading-relaxed', errorColor)}
        >
          {error}
        </p>
      )}
    </div>
  )
}

function getControlClasses(portal: PortalTone, hasError: boolean): string {
  const base =
    'w-full min-h-[44px] rounded-[8px] border px-3.5 py-2.5 text-[15px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-2'

  if (portal === 'club') {
    return cn(
      base,
      'bg-[#F6F4EF] text-[#101426] placeholder:text-[#4A4E62]/65',
      hasError
        ? 'border-[#B82A1B]'
        : 'border-[rgba(16,20,38,0.18)] hover:border-[rgba(16,20,38,0.34)]',
    )
  }

  return cn(
    base,
    'bg-[#101426] text-[#F6F4EF] placeholder:text-[#B5B3AC]/55',
    hasError
      ? 'border-[#FF8E7E]'
      : 'border-[rgba(246,244,239,0.2)] hover:border-[rgba(246,244,239,0.38)]',
  )
}

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id?: string
  label: string
  helperText?: string
  error?: string
  portal?: PortalTone
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { id: providedId, label, required, helperText, error, portal = 'club', className, ...props },
    ref,
  ) {
    const autoId = useId()
    const id = providedId ?? autoId
    const describedBy = error
      ? `${id}-error`
      : helperText
        ? `${id}-helper`
        : undefined

    return (
      <FieldChrome
        id={id}
        label={label}
        required={required}
        helperText={helperText}
        error={error}
        portal={portal}
      >
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(getControlClasses(portal, Boolean(error)), className)}
          {...props}
        />
      </FieldChrome>
    )
  },
)

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  id?: string
  label: string
  helperText?: string
  error?: string
  portal?: PortalTone
  options: readonly string[]
  placeholderOption?: string
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      id: providedId,
      label,
      required,
      helperText,
      error,
      portal = 'club',
      options,
      placeholderOption = 'Select an option',
      className,
      ...props
    },
    ref,
  ) {
    const autoId = useId()
    const id = providedId ?? autoId
    const describedBy = error
      ? `${id}-error`
      : helperText
        ? `${id}-helper`
        : undefined

    return (
      <FieldChrome
        id={id}
        label={label}
        required={required}
        helperText={helperText}
        error={error}
        portal={portal}
      >
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(getControlClasses(portal, Boolean(error)), className)}
          {...props}
        >
          <option value="">{placeholderOption}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </FieldChrome>
    )
  },
)

export interface TextareaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  id?: string
  label: string
  helperText?: string
  error?: string
  portal?: PortalTone
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  function TextareaField(
    {
      id: providedId,
      label,
      required,
      helperText,
      error,
      portal = 'club',
      rows = 4,
      className,
      ...props
    },
    ref,
  ) {
    const autoId = useId()
    const id = providedId ?? autoId
    const describedBy = error
      ? `${id}-error`
      : helperText
        ? `${id}-helper`
        : undefined

    return (
      <FieldChrome
        id={id}
        label={label}
        required={required}
        helperText={helperText}
        error={error}
        portal={portal}
      >
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            getControlClasses(portal, Boolean(error)),
            'min-h-[112px] resize-y',
            className,
          )}
          {...props}
        />
      </FieldChrome>
    )
  },
)

export interface CheckboxGroupFieldProps {
  label: string
  required?: boolean
  helperText?: string
  error?: string
  portal?: PortalTone
  options: readonly string[]
  selected: readonly string[]
  onToggle: (value: string) => void
}

export function CheckboxGroupField({
  label,
  required,
  helperText,
  error,
  portal = 'brand',
  options,
  selected,
  onToggle,
}: CheckboxGroupFieldProps) {
  const groupId = useId()
  const isLight = portal === 'club'
  const labelColor = isLight ? 'text-[#101426]' : 'text-[#F6F4EF]'
  const helperColor = isLight ? 'text-[#4A4E62]' : 'text-[#B5B3AC]'
  const errorColor = isLight ? 'text-[#B82A1B]' : 'text-[#FF8E7E]'

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${groupId}-error` : undefined}>
      <legend className={cn('text-sm font-medium tracking-[-0.005em]', labelColor)}>
        {label}
        {required && (
          <span
            className={cn('ml-1', isLight ? 'text-[#B82A1B]' : 'text-[#F2B84B]')}
            aria-hidden="true"
          >
            *
          </span>
        )}
      </legend>

      {helperText && !error && (
        <p className={cn('text-xs leading-relaxed', helperColor)}>{helperText}</p>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {options.map((option) => {
          const isChecked = selected.includes(option)
          return (
            <label
              key={option}
              className={cn(
                'flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-[8px] border px-3 py-2 text-sm transition-colors duration-150 select-none',
                isLight
                  ? isChecked
                    ? 'border-[#101426] bg-[rgba(183,172,255,0.08)] text-[#101426]'
                    : 'border-[rgba(16,20,38,0.16)] bg-[#F6F4EF] text-[#101426] hover:border-[rgba(16,20,38,0.34)]'
                  : isChecked
                    ? 'border-[#F2B84B] bg-[rgba(183,172,255,0.08)] text-[#F6F4EF]'
                    : 'border-[rgba(246,244,239,0.16)] bg-[#101426] text-[#F6F4EF] hover:border-[rgba(246,244,239,0.36)]',
              )}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggle(option)}
                className="h-4 w-4 shrink-0 rounded border-[rgba(246,244,239,0.3)] accent-[#7565F5]"
              />
              <span className="truncate">{option}</span>
            </label>
          )
        })}
      </div>

      {error && (
        <p
          id={`${groupId}-error`}
          role="alert"
          className={cn('text-xs font-medium leading-relaxed', errorColor)}
        >
          {error}
        </p>
      )}
    </fieldset>
  )
}
