import { useState } from "react";
import "./Pricing.css";

function Pricing() {
  const [billing, setBilling] = useState("monthly");

  const plans = [
    {
      name: "Starter",
      description: "Everything you need to get started.",
      monthly: 0,
      yearly: 0,
      features: [
        "Basic AI Studio access",
        "3 AI generations daily",
        "Essential workspace tools",
        "Basic project management",
        "Community support",
      ],
      button: "Get Started Free",
      popular: false,
    },
    {
      name: "Professional",
      description: "Powerful tools for growing businesses.",
      monthly: 19,
      yearly: 15,
      features: [
        "Unlimited AI generations*",
        "Advanced AI Assistant",
        "All workspace tools",
        "Advanced analytics",
        "Priority support",
        "Team collaboration",
      ],
      button: "Start Pro Plan",
      popular: true,
    },
    {
      name: "Business",
      description: "Complete control for ambitious teams.",
      monthly: 49,
      yearly: 39,
      features: [
        "Everything in Professional",
        "Advanced AI automation",
        "Multiple team workspaces",
        "Business insights",
        "Dedicated support",
        "Advanced integrations",
      ],
      button: "Choose Business",
      popular: false,
    },
  ];

  return (
    <section className="pricing-section" id="pricing-section">
      <div className="pricing-heading">
        <span className="pricing-eyebrow">
          ✦ SIMPLE & TRANSPARENT PRICING
        </span>

        <h2>
          Invest in your growth.
          <span> Choose your power.</span>
        </h2>

        <p>
          Start free and upgrade whenever you're ready.
          Choose the workspace that fits your ambitions.
        </p>

        <div className="pricing-billing">
          <button
            className={billing === "monthly" ? "active" : ""}
            onClick={() => setBilling("monthly")}
          >
            Monthly
          </button>

          <button
            className={billing === "yearly" ? "active" : ""}
            onClick={() => setBilling("yearly")}
          >
            Yearly
            <span>Save 20%</span>
          </button>
        </div>
      </div>

      <div className="pricing-grid">
        {plans.map((plan) => {
          const price =
            billing === "monthly" ? plan.monthly : plan.yearly;

          return (
            <div
              className={`pricing-card ${
                plan.popular ? "popular" : ""
              }`}
              key={plan.name}
            >
              {plan.popular && (
                <div className="pricing-popular-badge">
                  ✦ MOST POPULAR
                </div>
              )}

              <div className="pricing-card-top">
                <span className="pricing-plan-name">
                  {plan.name}
                </span>

                <p>{plan.description}</p>
              </div>

              <div className="pricing-price">
                <strong>
                  ${price}
                </strong>

                <span>
                  / {billing === "monthly" ? "month" : "month, billed yearly"}
                </span>
              </div>

              <a
                className="pricing-plan-btn"
                href="/signup"
                target="nexora-pages"
              >
                {plan.button} →
              </a>

              <div className="pricing-divider"></div>

              <h4>What's included</h4>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="pricing-note">
        * AI usage limits will depend on the selected plan.
        Pricing shown is a design preview and not an active subscription offer.
      </p>
    </section>
  );
}

export default Pricing;