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
  children,
}: FieldChromeProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium tracking-[-0.01em] text-[#0F172A]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#DC2626]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {helperText && !error && (
        <p id={`${id}-helper`} className="text-xs leading-relaxed text-[#475569]">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium leading-relaxed text-[#DC2626]"
        >
          {error}
        </p>
      )}
    </div>
  )
}

function getControlClasses(hasError: boolean): string {
  return cn(
    'w-full min-h-[42px] rounded-lg border bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2',
    hasError
      ? 'border-[#DC2626]'
      : 'border-[#E2E8F0] hover:border-[#CBD5E1]',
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
          className={cn(getControlClasses(Boolean(error)), className)}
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
          className={cn(getControlClasses(Boolean(error)), className)}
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
            getControlClasses(Boolean(error)),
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
  options,
  selected,
  onToggle,
}: CheckboxGroupFieldProps) {
  const groupId = useId()

  return (
    <fieldset
      className="flex flex-col gap-2"
      aria-describedby={error ? `${groupId}-error` : undefined}
    >
      <legend className="text-sm font-medium tracking-[-0.01em] text-[#0F172A]">
        {label}
        {required && (
          <span className="ml-1 text-[#DC2626]" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      {helperText && !error && (
        <p className="text-xs leading-relaxed text-[#475569]">{helperText}</p>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {options.map((option) => {
          const isChecked = selected.includes(option)
          return (
            <label
              key={option}
              className={cn(
                'flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors duration-150 select-none',
                isChecked
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#0F172A]'
                  : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
              )}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggle(option)}
                className="h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#2563EB]"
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
          className="text-xs font-medium leading-relaxed text-[#DC2626]"
        >
          {error}
        </p>
      )}
    </fieldset>
  )
}
