import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ZeroG Estates UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#05060a] p-6 text-[#eef1ff]">
          <div className="glass-panel max-w-md p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-extrabold text-[#eef1ff]">
              Something drifted off course
            </h1>
            <p className="text-sm text-[#9aa3c7]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="btn-primary-zerog inline-flex min-h-[44px] items-center px-6"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
