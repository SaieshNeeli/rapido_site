export default function App() {
  return (
    <div className="app-shell">
      <div className="demo-banner" role="note">
        EDUCATIONAL UI DEMO &bull; NOT AN OFFICIAL RAPIDO APP
      </div>

      <main className="stage-placeholder">
        <div className="brand-badge">SB</div>
        <h1 className="stage-title">SwiftBike Captain</h1>
        <p className="stage-subtitle">
          Mobile-first bike-taxi Captain dashboard demonstration
        </p>

        <section className="stage-card" aria-label="Stage 1 status">
          <span className="status-pill">Stage 1 Ready</span>
          <h2>React + Vite + GitHub Pages</h2>
          <p>
            Project initialized with mobile viewport configuration, Vite base
            path handling, and GitHub Actions deployment workflow.
          </p>
        </section>
      </main>
    </div>
  );
}
