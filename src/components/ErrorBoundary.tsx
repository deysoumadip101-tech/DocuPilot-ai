import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, RotateCcw, ShieldAlert } from 'lucide-react';
import { clearWorkspace } from '../utils/storage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Production React Error Boundary providing a calm recovery screen
 * if an unexpected runtime error occurs anywhere in the component tree.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is surfaced cleanly in the recovery UI without noisy console dumps.
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    clearWorkspace();
    try {
      sessionStorage.removeItem('regcompass-intro-seen');
    } catch {
      // Ignore restricted sessionStorage
    }
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFFBFA] px-5 py-12 text-[#3B0A1A]">
          <div className="w-full max-w-md rounded-2xl border border-[#DCC2C9] bg-white p-7 text-center shadow-layer-md">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F2D5DD] bg-[#FDF2F4]">
              <ShieldAlert className="h-6 w-6 text-[#B91C3C]" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
              DocuPilot encountered an unexpected issue. You can reload the page or reset saved browser data to recover cleanly.
            </p>
            <p className="mt-3 rounded-lg bg-[#FDF2F4] px-3 py-2 font-mono text-xs text-[#5A1E31]">
              {this.state.message}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCC2C9] bg-white px-4 py-2.5 text-sm font-medium text-[#3B0A1A] transition-colors hover:bg-[#FDF2F4] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Workspace</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
