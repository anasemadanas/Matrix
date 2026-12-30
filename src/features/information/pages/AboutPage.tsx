import { Link } from 'react-router-dom';

export function AboutPage() {
  return <article className="learn-page lesson-page">
    <header className="lesson-heading"><span className="eyebrow">ABOUT THIS WORKSPACE</span><h1>Linear algebra, clearly</h1><p>Matrix Workspace is an educational collection of calculators, worked steps, lessons, and geometric views.</p></header>
    <div className="lesson-content">
      <section><h2>What it can calculate</h2><p>Explore matrix and vector operations, row reduction, determinants, inverses, linear systems, vector spaces, eigen analysis, LU/QR/Cholesky/SVD, matrix norms, and selected symbolic polynomial operations. The <Link to="/learn">Learning Center</Link> connects definitions and worked examples to calculators.</p></section>
      <section><h2>Exact and approximate results</h2><p>Standard matrix, vector, eigen, and decomposition calculations use JavaScript floating-point numbers and are approximate. Supported linear-system workflows offer exact rational arithmetic and label exact verification. Symbolic operations use a bounded polynomial parser; they preserve domain restrictions and do not provide general-purpose computer algebra.</p></section>
      <section><h2>Visualization and computation limits</h2><p>Geometric plots currently focus on 2D. Eigenvector plots cover real 2×2 cases, and the systems plot covers two equations in two variables. The SVD interface limits matrices to 32 rows or columns and uses a worker for sufficiently large inputs; other calculations are bounded by browser memory and time.</p></section>
      <section><h2>Exports</h2><p>Text, JSON, CSV, LaTeX, PNG, and print-to-PDF exports are generated in the browser. PDF rendering and page breaks depend on the browser's print engine. PNG export uses a white background and has size limits.</p></section>
      <section><h2>Browser and local data</h2><p>The app is a client-side static site. Current Playwright coverage runs the full suite in Chromium and representative flows in Firefox and WebKit. This does not represent testing on physical phones or every Safari version. Workspace data stays in browser storage on this device; it is not encrypted and can be removed through the <Link to="/workspace">Workspace</Link> or browser site-data settings. Read the <Link to="/privacy">Privacy page</Link> for details.</p></section>
    </div>
  </article>;
}
