import { Component } from "react";

const BUTTON = "px-4 py-2 text-sm font-medium rounded-lg hover:opacity-90 transition-opacity";

/**
 * Catches a render crash in the routed content so the shell stays usable.
 * A class because React has no hook for this. Changing `resetKey` (the path)
 * clears the error, so sidebar navigation recovers without a reload.
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[Forge] Screen crashed:", error, info.componentStack);
  }

  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="max-w-md mx-auto mt-12 text-center">
        <h2 className="text-2xl font-bold font-headline text-on-surface">Something went wrong</h2>
        <p className="text-sm text-on-surface-variant mt-2 mb-4">
          This screen could not be shown. Your saved work is still on this device.
        </p>
        <div className="flex justify-center gap-2">
          <button
            onClick={() => window.location.reload()}
            className={`${BUTTON} bg-primary text-on-primary`}
          >
            Reload
          </button>
          {/* A full load, so whatever broke in memory is dropped too. */}
          <button
            onClick={() => window.location.assign("/")}
            className={`${BUTTON} bg-secondary-container text-on-secondary-container`}
          >
            Go home
          </button>
        </div>
      </div>
    );
  }
}
