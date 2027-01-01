import { Search, X } from 'lucide-react'
import { cn } from '../lib/cn'

export interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  className?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: SearchInputProps) {
  return (
    <div
      className={cn(
        'flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] pl-3.5 pr-1.5 transition-colors focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/20 dark:border-white/10 dark:bg-[#141B26] dark:focus-within:border-[#3B82F6] dark:focus-within:ring-[#3B82F6]/25 sm:min-h-[42px]',
        className,
      )}
    >
      <Search
        className="h-4 w-4 shrink-0 text-[#737373] dark:text-[#64748B]"
        aria-hidden="true"
      />
      <input
        type="text"
        role="searchbox"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            onChange('')
          }
        }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent py-2 font-sf-text text-base text-[#0A0A0A] placeholder:text-[#737373] focus:outline-none dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] sm:text-sm"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="inline-flex h-[38px] w-[38px] min-h-[38px] min-w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
