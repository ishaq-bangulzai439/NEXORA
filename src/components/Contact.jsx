import { useState } from "react";
import "./Contact.css";

function Contact() {
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Frontend-only preparation.
    // Actual sending will be enabled after backend integration.
    setStatus("ready");
  };

  return (
    <section className="nexora-contact" id="contact">
      <div className="contact-glow"></div>

      <div className="contact-container">

        <div className="contact-heading">
          <span className="contact-eyebrow">
            ✦ LET'S CONNECT
          </span>

          <h2>
            Have a vision?
            <span> Let's make it happen.</span>
          </h2>

          <p>
            Have a question, an idea, or a project in mind?
            We'd love to hear from you.
          </p>
        </div>

        <div className="contact-layout">

          <div className="contact-info">
            <span className="contact-info-label">
              GET IN TOUCH
            </span>

            <h3>
              Let's build something
              <span> extraordinary.</span>
            </h3>

            <p>
              Tell us what you're working on.
              Share your question or project details using the contact form.
            </p>

            <div className="contact-info-item">
              <div className="contact-info-icon">✉</div>
              <div>
                <span>Contact</span>
                <h4>Use the message form</h4>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-info-icon">◷</div>
              <div>
                <span>Availability</span>
                <h4>We're here to help</h4>
              </div>
            </div>

            <div className="contact-decoration">
              <span>✦</span>
              Ideas become reality here.
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >
            <div className="contact-form-heading">
              <h3>Send us a message</h3>
              <p>Fill in the details below.</p>
            </div>

            <div className="contact-input-row">

              <div className="contact-field">
                <label htmlFor="contact-name">
                  Your Name
                </label>

                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="John Smith"
                  minLength="2"
                  maxLength="80"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">
                  Email Address
                </label>

                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  maxLength="120"
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">
                Subject
              </label>

              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="How can we help?"
                minLength="3"
                maxLength="120"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">
                Your Message
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows="5"
                placeholder="Tell us about your idea..."
                minLength="10"
                maxLength="2000"
                required
              ></textarea>
            </div>

            <button
              className="contact-submit"
              type="submit"
            >
              Prepare Message <span>↗</span>
            </button>

            {status === "ready" && (
              <div className="contact-status" role="status">
                <span>✓</span>
                Your message is ready. Sending will be enabled
                after backend integration.
              </div>
            )}

            <div className="contact-form-note">
              ✦ We look forward to hearing from you.
            </div>

          </form>

        </div>
      </div>
    </section>
  );
}

export default Contact;