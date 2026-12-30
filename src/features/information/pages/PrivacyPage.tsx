import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return <article className="learn-page lesson-page">
    <header className="lesson-heading"><span className="eyebrow">YOUR BROWSER, YOUR WORKSPACE</span><h1>Privacy</h1><p>Matrix Workspace performs calculations locally in your browser.</p></header>
    <div className="lesson-content">
      <section><h2>What stays on this device</h2><p>Matrix calculations, expressions, and exports run in your browser. Saved matrices, calculation history, and workspace preferences use browser storage on this device. They are not sent to a Matrix Workspace calculation service.</p></section>
      <section><h2>Storage limits</h2><p>Browser storage can be cleared by browser settings, private browsing rules, device cleanup, or storage pressure. This application does not encrypt browser storage. Avoid saving sensitive information here.</p></section>
      <section><h2>Delete local data</h2><p>Open the <Link to="/workspace">local workspace</Link> to review and clear saved matrices and calculation history. Clearing site data in your browser also removes local workspace records and preferences.</p></section>
      <section><h2>Network use</h2><p>The app loads its deployed code and static assets from its hosting provider. It does not include analytics, advertising, or external calculation APIs. Your hosting provider may process ordinary delivery logs under its own policies.</p></section>
      <section><h2>Calculation limits</h2><p>Numerical operations use floating-point approximations. Exact rational arithmetic is available only in supported workflows. Symbolic operations have defined input and complexity limits; they are not a general purpose computer algebra system.</p></section>
    </div>
  </article>;
}
