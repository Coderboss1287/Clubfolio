import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

interface ErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof Error
        ? error.message
        : 'An unexpected runtime error occurred.'
    return {
      hasError: true,
      errorMessage: message,
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Clubfolio UI ErrorBoundary caught an error:', error, info)
  }

  private handleResetAndReload = () => {
    try {
      window.localStorage.removeItem('clubfolio_club_session')
      window.localStorage.removeItem('clubfolio:club_session')
      window.localStorage.removeItem('clubfolio_brand_session')
      window.localStorage.removeItem('clubfolio:brand_session')
    } catch {
      // Ignore storage errors
    }
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] px-5 py-10 text-[#000000]">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 text-center">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#DC2626]">
              Application Recovery
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
              Something went wrong
            </h1>
            <p className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-left font-sf-text text-xs text-[#475569] break-words">
              {this.state.errorMessage || 'Unknown rendering error.'}
            </p>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
            >
              Reset Session &amp; Reload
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
