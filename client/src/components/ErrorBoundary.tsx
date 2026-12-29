import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fallback-page">
          <div className="fallback-card">
            <div className="fallback-code" aria-hidden="true">!</div>
            <h1>Unexpected error</h1>
            <p>Something went wrong. Please refresh the page.</p>
            <button type="button" className="btn main" onClick={() => window.location.reload()}>
              Refresh page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
