import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  /** Shown in the fallback so the user knows which tool failed. */
  label?: string;
}

interface State {
  error: Error | null;
}

/**
 * Catches render-phase errors so one failing tool cannot blank the whole site.
 *
 * Without this, an exception thrown during render (for example a QR payload
 * that exceeds the format's capacity) unmounts the entire React root and the
 * user is left with a white page and no way back.
 *
 * Note this catches errors during render, lifecycle and constructors only.
 * Errors thrown inside event handlers do not reach it and must still be
 * handled where they occur.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Tool crashed:", error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        role="alert"
        className="mx-auto my-12 max-w-xl rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center"
      >
        <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-destructive" />
        <h2 className="mb-2 text-lg font-semibold">
          {this.props.label ? `${this.props.label} hit an error` : "Something went wrong"}
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          This happened entirely in your browser — nothing was uploaded. You can
          try again, or reload the page.
        </p>
        <p className="mb-4 break-words rounded bg-muted px-3 py-2 text-left font-mono text-xs text-muted-foreground">
          {error.message}
        </p>
        <div className="flex justify-center gap-2">
          <Button onClick={this.reset} variant="default">
            <RotateCcw className="mr-2 h-4 w-4" />
            Try again
          </Button>
          <Button onClick={() => window.location.reload()} variant="outline">
            Reload page
          </Button>
        </div>
      </div>
    );
  }
}
