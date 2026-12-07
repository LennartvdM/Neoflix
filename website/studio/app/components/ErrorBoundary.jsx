/**
 * ErrorBoundary.jsx — a view that breaks shows a message, not a blank page.
 *
 * Without one, any error while drawing took the whole Studio down — sidebar
 * included — and Back couldn't bring it back, because nothing was left to
 * redraw. Now the broken part says so and offers a reload; moving to
 * another page (the sidebar, Back, the address) clears it and tries again.
 * Her drafts are untouched either way: they live in IndexedDB.
 *
 * App.jsx puts one around the page beside the sidebar, and main.jsx one
 * around everything, for an error in the sidebar or the frame itself.
 */
import React from 'react';
import { AlertTriangle, RefreshCw, LayoutGrid } from 'lucide-react';
import { isStaleChunk } from '../lib/staleChunk.js';

export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[studio] a view failed to draw:', error, info?.componentStack);
  }

  // `resetKey` (App.jsx: the route) changing means she went somewhere else:
  // try drawing again. Reset in the same render as the new route — a reset
  // on `hashchange` alone redrew the broken page once more and caught it again.
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  // Without a resetKey (main.jsx's, around everything): any move clears it.
  componentDidMount() {
    if (this.props.resetKey !== undefined) return;
    this.onHash = () => this.state.error && this.setState({ error: null });
    window.addEventListener('hashchange', this.onHash);
  }

  componentWillUnmount() {
    if (this.onHash) window.removeEventListener('hashchange', this.onHash);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const stale = isStaleChunk(error);
    return (
      <div className="st-center" style={{ flex: 1, minHeight: this.props.whole ? '100vh' : '100%' }}>
        <div className="st-signin" role="alert">
          <AlertTriangle size={28} color="var(--st-danger)" />
          <h1>{stale ? 'The Studio was updated' : 'This page couldn’t be shown'}</h1>
          <p className="st-muted">
            {stale
              ? 'A new version went live while this tab was open, and part of it couldn’t be loaded. Reload to continue.'
              : 'Something went wrong while drawing it. Reload the Studio, or open another page.'}{' '}
            Your edits are kept in this browser.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
            <button type="button" className="st-btn" data-variant="primary" onClick={() => window.location.reload()}>
              <RefreshCw size={16} /> Reload
            </button>
            {!this.props.whole && (
              <a className="st-btn" href="#/" style={{ textDecoration: 'none' }}>
                <LayoutGrid size={16} /> Overview
              </a>
            )}
          </div>
          {!stale && <p className="st-muted" style={{ fontSize: 12, marginTop: 16, wordBreak: 'break-word' }}>{String(error?.message || error)}</p>}
        </div>
      </div>
    );
  }
}
