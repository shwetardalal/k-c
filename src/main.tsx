import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
  componentDidCatch(error: any) { console.error("CAUGHT BY ERROR BOUNDARY", error) }
  render() {
    if (this.state.hasError) return <div style={{ padding: '50px', color: 'red' }}><h1>FATAL CRASH</h1><pre style={{ whiteSpace: 'pre-wrap' }}>{(this.state.error as any)?.stack}</pre></div>;
    return (this.props as any).children;
  }
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
