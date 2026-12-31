import Link from "next/link";

import Brand from "../components/Brand";
import Dashboard from "../components/Dashboard";

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Navigation bar */}
      <header className="landing-header">
        <Link href="/" aria-label="ApplyFlow home">
          <Brand />
        </Link>

        <Link href="/dashboard" className="secondary-button">
          Log in
        </Link>
      </header>

      <main className="landing-main">
        {/* Hero section */}
        <section className="hero">
          <p className="hero-label">LESS CHAOS. MORE MOMENTUM.</p>

          <h1>Take control of your job search</h1>

          <p className="hero-description">
            One calm space to save opportunities, track applications and plan
            your next move.
          </p>

          <Link href="/dashboard" className="primary-button hero-button">
            Get Started
          </Link>

          <p className="hero-note">
            Your next chapter, thoughtfully organised.
          </p>
        </section>

        {/* Dashboard preview */}
        <section className="preview-card" aria-label="Dashboard preview">
          <div className="preview-header">
            <span>YOUR JOB SEARCH, AT A GLANCE</span>

            <span>Everything in its right place</span>
          </div>

          <div className="preview-window">
            <Dashboard preview />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <span className="font-semibold text-slate-800">ApplyFlow</span>

        <p>Save thoughtfully. Apply confidently. Move forward.</p>

        <span>Built around your next step.</span>
      </footer>
    </div>
  );
}
