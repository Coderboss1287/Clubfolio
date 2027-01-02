import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

interface ErrorBoundaryState {
  hasError: boolean
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error: unknown) {
    // Log only the error class name — never raw messages, stacks, component trees, or PII.
    const errorType = error instanceof Error ? error.name : 'UnknownError'
    console.error(`Clubfolio UI render error (${errorType})`)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] items-center justify-center bg-[#FFFFFF] px-4 py-10 text-[#0A0A0A] dark:bg-[#0B0F17] dark:text-[#F8FAFC] sm:px-6">
          <div className="isolate w-full max-w-md rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 text-center dark:border-white/[0.12] dark:bg-[#141B26]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#991B1B] dark:text-red-400">
              Application Recovery
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              Something went wrong
            </h1>
            <p className="mt-3 font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8]">
              An unexpected display error occurred. Please reload the page to
              continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
