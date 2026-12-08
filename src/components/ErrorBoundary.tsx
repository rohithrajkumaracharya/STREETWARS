import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected storefront error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary exception:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-dark-surface text-dark-on-surface flex items-center justify-center p-gutter-lg">
          <div className="max-w-md w-full border border-accent bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-widest text-accent">
              STREETWARS // RECOVERY
            </span>
            <h1 className="font-title text-title-lg uppercase">
              Storefront Sync Interrupted
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Something went wrong while communicating with the live catalog. Reload to reconnect cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
