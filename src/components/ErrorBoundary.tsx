import React from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Evs Meadowfarm ErrorBoundary caught:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-[#F4EFE4] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] p-6 shadow-xl space-y-4 text-center">
            <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#2D5A27]">
              Ev&apos;s Meadowfarm
            </h1>
            <p className="text-sm text-[#4A3D2C] leading-relaxed">
              We hit a small bump while syncing your farm. Your saved progress stays safe — tap below to reload the farm.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Farm</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
