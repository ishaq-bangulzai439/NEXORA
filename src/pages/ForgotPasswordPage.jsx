
import { useState } from "react";
import { Link } from "react-router-dom";
import { useThemeContext } from "../app/theme-context";
import PageLayout from "../components/layout/PageLayout";
import "./ForgotPasswordPage.css";

function ForgotPasswordPage() {
  const { theme } = useThemeContext();
  const darkMode = theme === "dark";

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubmitted(true);
  };

  return (
    <PageLayout>
      <main className={`forgot-page ${darkMode ? "forgot-dark" : ""}`}>
        <div className="forgot-glow forgot-glow-one"></div>
        <div className="forgot-glow forgot-glow-two"></div>

        <section className="forgot-card">
          <Link to="/" className="forgot-logo">
            <span>N</span> NEXORA<span className="forgot-logo-dot">.</span>
          </Link>

          <div className="forgot-icon">
            {submitted ? "✓" : "✉"}
          </div>

          {submitted ? (
            <>
              <h1>Check your inbox</h1>
              <p>
                Your request has been received for <strong>{email}</strong>.
                Password reset emails will work once authentication is
                connected to the backend.
              </p>

              <button
                type="button"
                className="forgot-submit"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
              >
                Try another email
                <span>↗</span>
              </button>
            </>
          ) : (
            <>
              <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

              <h1>Forgot your password?</h1>

              <p>
                No worries. Enter your registered email address to start
                the password recovery process.
              </p>

              <form onSubmit={handleSubmit}>
                <label htmlFor="forgot-email">Email Address</label>

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

                <button type="submit" className="forgot-submit">
                  Send Reset Link
                  <span>↗</span>
                </button>
              </form>
            </>
          )}

          <Link to="/login" className="forgot-back">
            ← Back to Log In
          </Link>

          <div className="forgot-footer">
            © {new Date().getFullYear()} NEXORA · Crafted for what's next
          </div>
        </section>
      </main>
    </PageLayout>
  );
}

export default ForgotPasswordPage;
