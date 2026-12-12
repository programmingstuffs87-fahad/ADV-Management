import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '2rem', textAlign: 'center' }}>
          <AlertTriangle size={48} style={{ color: 'var(--red)', marginBottom: '1rem' }} />
          <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text)' }}>Something went wrong</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>We're sorry, an unexpected error occurred while rendering this page.</p>
          <pre style={{ textAlign: 'left', background: 'var(--bg-elevated)', padding: '1rem', borderRadius: '6px', fontSize: 12, color: 'var(--text-faint)', maxWidth: '100%', overflowX: 'auto', marginBottom: '1.5rem' }}>
            {this.state.error?.message}
          </pre>
          <button 
            onClick={() => this.setState({ hasError: false, error: null })} 
            style={{ padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 6, color: 'white', cursor: 'pointer', fontWeight: 500 }}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
