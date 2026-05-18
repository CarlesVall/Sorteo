import { Component, type ErrorInfo, type ReactNode } from 'react';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  error: Error | null;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render failed', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="min-h-screen bg-[radial-gradient(circle_at_20%_0%,#f4fff7_0%,#d8f1df_46%,#8ed3a7_100%)] px-4 py-10 text-[#111111]">
          <section className="mx-auto max-w-3xl rounded-lg border border-[#d4af37] bg-[#fffdf2] p-5 shadow-[8px_8px_0_#0b6b4f]">
            <p className="text-sm font-black uppercase text-[#b11226]">Error al cargar la app</p>
            <h1 className="mt-2 text-2xl font-black">La pantalla se quedo en blanco por una excepcion.</h1>
            <pre className="mt-4 overflow-auto rounded-md bg-[#fff1f2] p-4 text-sm font-semibold text-[#b11226]">
              {this.state.error.message}
            </pre>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
