/**
 * ErrorBoundary — catches unexpected React errors
 * Shows a friendly recovery screen instead of a blank page.
 */

import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('YojnaSetu error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white items-center justify-center px-6 text-center">
        <p className="text-5xl mb-4">🌉</p>
        <h1 className="text-lg font-semibold text-gray-800 mb-2 font-hindi">
          कुछ गड़बड़ी हुई
        </h1>
        <p className="text-sm text-gray-500 mb-1 font-hindi">Something went wrong</p>
        <p className="text-xs text-gray-400 mb-6 bg-gray-50 rounded-xl px-3 py-2 font-mono break-all">
          {this.state.error?.message || 'Unknown error'}
        </p>
        <button
          onClick={this.handleReset}
          className="bg-saffron-500 text-white px-6 py-3 rounded-2xl text-sm font-semibold hover:bg-saffron-600 transition-colors"
        >
          🔄 दोबारा शुरू करें / Restart
        </button>
        <p className="text-xs text-gray-400 mt-4 font-hindi">
          समस्या बनी रहे तो: <strong>1800-121-3468</strong>
        </p>
      </div>
    );
  }
}

export default ErrorBoundary;
