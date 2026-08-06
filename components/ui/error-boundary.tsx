import { Component, ErrorInfo, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error boundary that catches render errors anywhere in the component tree,
 * displaying a calm fallback so a single broken view can't take down the app.
 * Logs the error so you can wire up Sentry/LogRocket in the future.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true, error: null, errorInfo: null };
  }

  static logErrorToService(error: Error, errorInfo: ErrorInfo) {
    void error;
    void errorInfo;
    if (typeof console !== "undefined" && process.env.NODE_ENV !== "test") {
      console.error("[ErrorBoundary]", error, errorInfo);
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error: error.message ? error : null, errorInfo });
    ErrorBoundary.logErrorToService(error, errorInfo);
  }

  private reset() {
    this.setState({ hasError: false, error: null, errorInfo: null });
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <div
        className={cn(
          "flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-lg",
          "border border-sage bg-surface p-6 text-center"
        )}
      >
        <h3 className="font-display text-lg font-semibold text-ink">
          Something didn't render
        </h3>
        <p className="max-w-md text-sm text-muted">
          A problem occurred while displaying this view. You can reload the page
          or try again.
        </p>
        {process.env.NODE_ENV === "development" && this.state.error && (
          <pre className="max-w-full overflow-x-auto rounded bg-ink/5 p-2 text-left text-xs text-danger">
            {this.state.error.message}
          </pre>
        )}
        <button
          onClick={() => this.reset()}
          className="rounded-md bg-evergreen px-4 py-1.5 text-sm font-medium text-white hover:bg-evergreen/90"
        >
          Try again
        </button>
      </div>
    );
  }
}
