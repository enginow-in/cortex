import React, { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-[#0d0f14] text-white p-6">
          <div className="max-w-md w-full bg-[#13151c] border border-white/[0.08] rounded-2xl p-8 flex flex-col items-center text-center gap-6 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 text-3xl font-bold">
              !
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-xl font-semibold text-slate-100 tracking-tight">Something went wrong</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                An unexpected rendering error occurred. You can attempt to recover the component or refresh the application.
              </p>
            </div>
            {this.state.error && (
              <div className="w-full bg-black/40 border border-white/[0.04] rounded-lg p-3 text-left">
                <code className="text-[10px] text-red-400 font-mono break-all line-clamp-3">
                  {this.state.error.toString()}
                </code>
              </div>
            )}
            <button
              onClick={this.handleReset}
              className="w-full py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-br from-indigo-500 to-violet-700 hover:from-indigo-400 hover:to-violet-600 active:from-indigo-600 active:to-violet-800 border border-indigo-500/30 shadow-lg shadow-indigo-500/20 transition-all duration-150 cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
