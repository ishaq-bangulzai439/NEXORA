import PageLayout from '../components/layout/PageLayout';
import { useRef } from 'react';
import './About.css';

function About() {
  const aboutCardRef = useRef(null);

  const handleAboutMove = (e) => {
    const card = aboutCardRef.current;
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

  const handleAboutLeave = () => {
    const card = aboutCardRef.current;
    if (!card) return;

    card.style.setProperty('--rotate-x', '0deg');
    card.style.setProperty('--rotate-y', '0deg');
  };

  return (
    <PageLayout>
    <main className="about-page">
      <section className="about-section">
        <div className="about-content">
          <span className="about-eyebrow">
            ✦ ABOUT NEXORA
          </span>

          <h2>
            Work smarter.
            <span> Grow faster.</span>
          </h2>

          <p>
            NEXORA brings your entire business workflow into one
            intelligent workspace. Manage your projects, organize
            your team and simplify everyday tasks without switching
            between multiple platforms.
          </p>

          <div className="about-points">
            <div>
              <span>✦</span>
              <p>Everything connected in one place</p>
            </div>

            <div>
              <span>✦</span>
              <p>AI-powered tools for smarter workflows</p>
            </div>

            <div>
              <span>✦</span>
              <p>Built to grow with your business</p>
            </div>
          </div>

          <a className="about-btn" href="/features" target="nexora-pages">
            Discover NEXORA →
          </a>
        </div>

        <div className="about-visual">
          <div
            className="about-visual-card"
            ref={aboutCardRef}
            onMouseMove={handleAboutMove}
            onMouseLeave={handleAboutLeave}
          >
            <span className="about-card-icon">✦</span>

            <h3>One Workspace.</h3>
            <h3>Infinite Growth.</h3>

            <p>
              Your ideas, projects and productivity — connected.
            </p>

            <div className="about-card-bottom">
              <span>✦ NEXORA</span>
              <span>SMARTER WORK</span>
            </div>
          </div>
        </div>
      </section>
    </main>
    </PageLayout>
  );
}

export default About;