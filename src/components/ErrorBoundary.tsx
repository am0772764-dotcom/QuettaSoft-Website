import { Component, ErrorInfo, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFD] px-4 text-[#202124]">
          <div className="g-card max-w-md rounded-2xl p-8 text-center">
            <p className="text-xs font-semibold text-[#D93025]">Application Notice</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202124]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
              A runtime or permission error interrupted this view. You can
              reload or return to the homepage.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="g-btn-primary inline-flex min-h-[42px] items-center rounded-lg px-5 py-2 text-sm font-semibold"
              >
                Return Home
              </button>
              <Link
                to="/contact"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="g-btn-secondary inline-flex min-h-[42px] items-center rounded-lg px-4 py-2 text-sm font-medium"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
