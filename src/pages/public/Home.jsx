
import './Home.css';
import Features from "../../components/Features";
import AIStudio from "../../components/AIStudio";
import Navbar from '../../components/layout/Navbar';
import { useEffect, useRef } from 'react';
import DashboardPreview from "../../components/DashboardPreview";
import Pricing from "../../components/Pricing";
import Testimonials from "../../components/Testimonials";
import Contact from "../../components/Contact";
import Footer from "../../components/Footer";

function Home() {
  useEffect(() => {
    window.name = 'nexora-home';
  }, []);

  const heroCardRef = useRef(null);

  const handleHeroMove = (e) => {
    const card = heroCardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateX = ((y / rect.height) - 0.5) * -12;
    const rotateY = ((x / rect.width) - 0.5) * 12;

    card.style.setProperty('--rotate-x', `${rotateX}deg`);
    card.style.setProperty('--rotate-y', `${rotateY}deg`);
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  const handleHeroLeave = () => {
    const card = heroCardRef.current;
    if (!card) return;

    card.style.setProperty('--rotate-x', '0deg');
    card.style.setProperty('--rotate-y', '0deg');
  };

  const stats = [
    {
      number: '01',
      title: 'Unified Platform',
      description: 'Everything in one workspace.',
      icon: '✦',
    },
    {
      number: '14',
      title: 'AI Studio Tools',
      description: 'Creative and productivity tools in one place.',
      icon: '⚡',
    },
    {
      number: 'AI',
      title: 'AI Powered',
      description: 'Smarter and faster workflows.',
      icon: '✧',
    },
    {
      number: 'ONE',
      title: 'Connected Workspace',
      description: 'Keep your work organized in one place.',
      icon: '◷',
    },
  ];

  return (
    <>
      <Navbar />

      <main className="home-page">

        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-content">
            <span className="hero-badge">
              ✦ The Future of Business Management
            </span>

            <h1>
              One Platform.
              <span> Endless Possibilities.</span>
            </h1>

            <p>
              Manage projects, teams, workflows and AI-powered
              tools — all in one intelligent workspace.
            </p>

            <div className="hero-actions">
              <a className="primary-btn" href="/signup" target="nexora-pages">
                Get Started →
              </a>

              <a className="secondary-btn" href="/features" target="nexora-pages">
                Explore Platform
              </a>
            </div>

            <div className="hero-trust">
              Built for freelancers, startups and growing businesses.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div
              className="visual-card"
              ref={heroCardRef}
              onMouseMove={handleHeroMove}
              onMouseLeave={handleHeroLeave}
            >
              <div className="visual-top">
                <span>✦ NEXORA AI</span>
                <span className="live-dot">● Workspace Preview</span>
              </div>

              <h2>Your workspace,</h2>
              <h2>reimagined.</h2>

              <div className="visual-stats">
                <div>
                  <strong>14</strong>
                  <small>AI Studio Tools</small>
                </div>

                <div>
                  <strong>AI</strong>
                  <small>Powered</small>
                </div>
              </div>

              <div className="visual-progress">
                <span></span>
              </div>

              <small>
                Everything connected. Everything organized.
              </small>
            </div>
          </div>
        </section>

        {/* NEXORA ADVANTAGE */}
        <section className="stats-section">
          <div className="stats-heading">
            <span className="stats-eyebrow">
              ✦ THE NEXORA ADVANTAGE
            </span>

            <h2>
              Everything you need.
              <span> All in one place.</span>
            </h2>

            <p>
              A smarter workspace designed to simplify your work
              and help your business move forward.
            </p>
          </div>

          <div className="stats-grid">
            {stats.map((item, index) => (
              <div
                className={`stat-card stat-card-${index + 1}`}
                key={item.title}
                style={{ animationDelay: `${index * 0.12}s` }}
              >
                <div className="stat-card-top">
                  <div className="stat-icon">{item.icon}</div>
                  <span className="stat-card-index">
                    0{index + 1}
                  </span>
                </div>

                <div className="stat-card-visual" aria-hidden="true">
                  <span className="stat-visual-symbol">
                    {item.icon}
                  </span>
                </div>

                <div className="stat-card-content">
                  <strong className="stat-number">{item.number}</strong>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <div className="stat-card-line"></div>
                <span className="stat-card-corner">↗</span>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES SECTION */}
        <Features />

        {/* AI STUDIO SECTION */}
        <AIStudio />

        {/* DASHBOARD SECTION */}
        <DashboardPreview />

        {/* PRICING SECTION */}
        <Pricing />

        {/* TESTIMONIALS SECTION */}
        <Testimonials />

        {/* CONTACT SECTION */}
        <Contact />

      </main>

      <Footer />
    </>
  );
}

export default Home;
