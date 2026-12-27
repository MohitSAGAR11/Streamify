import { Component, Suspense } from "react";
import PageLoader from "./PageLoader";

// A lazy chunk can fail to download (offline, or replaced by a new deploy).
class LoadErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="flex flex-col items-center justify-center gap-4 h-screen">
        <p>Could not load this page.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}

const LazyPage = ({ children }) => (
  <LoadErrorBoundary>
    <Suspense fallback={<PageLoader />}>{children}</Suspense>
  </LoadErrorBoundary>
);

export default LazyPage;
