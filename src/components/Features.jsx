import { useRef } from "react";
import "./Features.css";

const features = [
  {
    number: "01",
    category: "ARTIFICIAL INTELLIGENCE",
    title: "AI That Thinks Ahead.",
    description:
      "Turn complex ideas into intelligent solutions with powerful AI-driven tools.",
    className: "ai-feature",
    tag: "AI POWERED",
  },
  {
    number: "02",
    category: "SMART MANAGEMENT",
    title: "Everything. One Space.",
    description:
      "Manage your workflow, projects and productivity from one intelligent dashboard.",
    className: "dashboard-feature",
    tag: "ALL IN ONE",
  },
  {
    number: "03",
    category: "ADVANCED ANALYTICS",
    title: "See Beyond Numbers.",
    description:
      "Discover meaningful insights and make smarter decisions with real-time analytics.",
    className: "analytics-feature",
    tag: "LIVE INSIGHTS",
  },
];

function Features() {
  const cardRefs = useRef([]);

  const handleCardMove = (e, index) => {
    const card = cardRefs.current[index];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty(
      "--rotate-x",
      `${((y / rect.height) - 0.5) * -10}deg`
    );

    card.style.setProperty(
      "--rotate-y",
      `${((x / rect.width) - 0.5) * 10}deg`
    );

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  };

  const handleCardLeave = (index) => {
    const card = cardRefs.current[index];
    if (!card) return;

    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  };

  return (
    <section className="features-section" id="features">
      <div className="features-container">

        <div className="features-heading">
          <span className="features-eyebrow">
            <span className="eyebrow-dot"></span>
            THE NEXORA ADVANTAGE
          </span>

          <h2>
            Everything You Need.
            <span> Nothing You Don't.</span>
          </h2>

          <p>
            Powerful tools. Intelligent technology.
            One seamless experience designed to move you forward.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <article
              className={`feature-card ${feature.className}`}
              key={feature.number}
              ref={(el) => (cardRefs.current[index] = el)}
              onMouseMove={(e) => handleCardMove(e, index)}
              onMouseLeave={() => handleCardLeave(index)}
            >

              <div className="feature-card-top">
                <span className="feature-number">
                  {feature.number}
                </span>

                <span className="feature-tag">
                  {feature.tag}
                </span>
              </div>

              {/* AI NEURAL NETWORK VISUAL */}
              {index === 0 && (
                <div className="feature-visual ai-visual">
                  <div className="neural-ring neural-ring-one"></div>
                  <div className="neural-ring neural-ring-two"></div>

                  <div className="neural-line line-one"></div>
                  <div className="neural-line line-two"></div>
                  <div className="neural-line line-three"></div>
                  <div className="neural-line line-four"></div>

                  <span className="neural-node node-one"></span>
                  <span className="neural-node node-two"></span>
                  <span className="neural-node node-three"></span>
                  <span className="neural-node node-four"></span>
                  <span className="neural-node node-five"></span>
                  <span className="neural-node node-six"></span>

                  <div className="ai-core">
                    <span>✳</span>
                    <small>AI</small>
                  </div>

                  <span className="ai-status">NEURAL ACTIVE</span>
                </div>
              )}

              {/* SMART DASHBOARD VISUAL */}
              {index === 1 && (
                <div className="feature-visual dashboard-visual">
                  <div className="mini-dashboard">
                    <div className="mini-dashboard-header">
                      <span className="dashboard-dots">
                        <i></i><i></i><i></i>
                      </span>
                      <span>OVERVIEW</span>
                    </div>

                    <div className="dashboard-stats">
                      <div>
                        <small>Revenue</small>
                        <strong>$24.8k</strong>
                        <em>+18.6%</em>
                      </div>

                      <div>
                        <small>Growth</small>
                        <strong>86.4%</strong>
                        <em>+12.2%</em>
                      </div>
                    </div>

                    <div className="dashboard-chart">
                      {[35, 55, 42, 75, 52, 90, 68, 100].map(
                        (height, i) => (
                          <span
                            key={i}
                            style={{ "--bar-height": `${height}%` }}
                          ></span>
                        )
                      )}
                    </div>

                    <div className="dashboard-bottom">
                      <span>Performance</span>
                      <span>Live data ↗</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ADVANCED ANALYTICS VISUAL */}
              {index === 2 && (
                <div className="feature-visual analytics-visual">
                  <div className="analytics-glow"></div>

                  <div className="analytics-label">
                    <span>GROWTH OVERVIEW</span>
                    <strong>+32.8%</strong>
                  </div>

                  <div className="analytics-chart">
                    {[28, 42, 36, 60, 49, 76, 64, 92, 72, 100].map(
                      (height, i) => (
                        <span
                          key={i}
                          style={{ "--bar-height": `${height}%` }}
                        ></span>
                      )
                    )}
                  </div>

                  <div className="analytics-footer">
                    <span>JAN</span>
                    <span>MAR</span>
                    <span>MAY</span>
                    <span>JUL</span>
                    <span>SEP</span>
                  </div>
                </div>
              )}

              <div className="feature-content">
                <span className="feature-category">
                  {feature.category}
                </span>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <span className="feature-explore">
                  Explore capability <span>↗</span>
                </span>
              </div>

            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;