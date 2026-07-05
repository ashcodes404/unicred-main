// src/components/ErrorBoundary.jsx
// ─────────────────────────────────────────────────────────────
// WHAT IS AN "ERROR BOUNDARY" AND WHY DO WE NEED ONE?
// Normally, if ANY component anywhere in the app throws an error while
// rendering (a bug, unexpected data shape, etc.), React unmounts the
// ENTIRE app and the visitor sees a blank white screen with nothing on
// it — no error message, no way to recover, just... nothing.
//
// An Error Boundary is a special React component that "catches" render
// errors from every component underneath it in the tree, and shows a
// friendly fallback UI instead of letting the whole page go blank.
//
// WHY IS THIS A CLASS COMPONENT, NOT A FUNCTION COMPONENT?
// As of React 19, error boundaries can ONLY be written as class
// components — there is no hook (like useState/useEffect) that gives a
// function component this "catch errors from my children" ability yet.
// This is the one place in this project where a class component is used
// instead of a function component, purely because React requires it.
//
// WHAT AN ERROR BOUNDARY CANNOT CATCH:
// - Errors inside event handlers (e.g. a bug in a button's onClick) —
//   those need their own try/catch.
// - Errors in async code (e.g. inside a .then()/await outside of
//   render) — same, needs its own try/catch.
// - Errors during server-side rendering (not relevant here — this is a
//   Vite client-only app, no SSR).
// It ONLY catches errors thrown while React is actually rendering a
// component, or in a lifecycle method.
// ─────────────────────────────────────────────────────────────

import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    // This component's OWN state just tracks "did something break".
    // hasError starts false — we assume everything is fine until React
    // tells us otherwise.
    this.state = { hasError: false }
  }

  /**
   * getDerivedStateFromError — a REQUIRED static lifecycle method for
   * class-based error boundaries. React automatically calls this the
   * moment ANY child component throws during rendering, passing in the
   * error that was thrown.
   *
   * "static" means this method belongs to the ErrorBoundary CLASS itself,
   * not to one specific instance of it — React calls it without needing
   * an actual ErrorBoundary object to exist yet.
   *
   * Whatever object we RETURN here gets merged into this component's
   * state — so returning { hasError: true } is what flips our fallback
   * UI on below in render().
   */
  static getDerivedStateFromError() {
    return { hasError: true }
  }

  /**
   * componentDidCatch — another lifecycle method React calls after an
   * error is caught, alongside getDerivedStateFromError. This is the
   * right place to LOG the error (e.g. send it to an error-tracking
   * service later) — it doesn't control what gets rendered, unlike
   * getDerivedStateFromError above.
   *
   * For now we just log it to the browser console so it's visible during
   * development; a production app would typically send `error` and
   * `errorInfo` to a monitoring service (Sentry, LogRocket, etc.) here.
   */
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      // Friendly fallback UI — no technical jargon, no stack trace shown
      // to the visitor, just a clear message and a way to recover
      // (reloading the page resets React's entire component tree, which
      // clears whatever bad state caused the crash).
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#e7ebf3] px-6 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">Something went wrong</h1>
          <p className="max-w-sm text-sm text-slate-500">
            We hit an unexpected error. Try reloading the page — if this keeps happening, please contact support.
          </p>
          <button
            type="button"
            // window.location.reload() = built-in browser function that
            // reloads the current page from scratch, exactly like the
            // visitor pressing the browser's refresh button.
            onClick={() => window.location.reload()}
            className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(99,102,241,0.28)]"
          >
            Reload page
          </button>
        </div>
      )
    }

    // No error so far — render the app as normal. `this.props.children`
    // is whatever was placed BETWEEN <ErrorBoundary> and </ErrorBoundary>
    // wherever this component is used (see App.jsx).
    return this.props.children
  }
}

export default ErrorBoundary
