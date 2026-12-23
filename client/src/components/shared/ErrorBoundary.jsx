import { Component } from 'react';
import Button from '../ui/Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-primary-bg text-primary-text flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-2xl font-display font-bold">Something went wrong</h1>
          <p className="text-sm text-secondary-text max-w-md">
            An unexpected error occurred. Please reload the page to continue.
          </p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
