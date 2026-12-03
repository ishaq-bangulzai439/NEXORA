
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import "./AuthPage.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

async function authRequest(endpoint, payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Backend se connection nahi ho raha. Please try again.");
  }

  const data = await response.json().catch(() => null);

  if (!data || typeof data !== "object") {
    throw new Error("Invalid server response. Please try again.");
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Authentication failed.");
  }

  return data;
}

const authAPI = {
  register: (payload) => authRequest("/auth/register", payload),
  login: (payload) => authRequest("/auth/login", payload),
  adminLogin: (payload) => authRequest("/auth/admin/login", payload),
};

function saveAuthSession(result, persistent = false) {
  try {
    const responseData = result?.data || result;
    const token = responseData?.token || responseData?.accessToken;
    const user = responseData?.user;

    if (
      typeof token !== "string" ||
      !token.trim() ||
      !user ||
      !user.id ||
      !user.role
    ) {
      return false;
    }

    localStorage.removeItem("nexora-token");
    sessionStorage.removeItem("nexora-token");
    localStorage.removeItem("nexora-user");
    sessionStorage.removeItem("nexora-user");

    const storage = persistent ? localStorage : sessionStorage;

    storage.setItem("nexora-token", token);
    storage.setItem("nexora-user", JSON.stringify(user));

    return true;
  } catch (error) {
    console.error("Authentication session error:", error);
    return false;
  }
}

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminLogin = location.pathname === "/admin/login";
  const isSignup = location.pathname === "/signup";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState(
    location.state?.message ||
      (location.state?.registered
        ? "Account created successfully. Please log in."
        : "")
  );

  const [messageType, setMessageType] = useState(
    location.state?.message ? "error" : "success"
  );

  const [formData, setFormData] = useState({
    name: "",
    email: location.state?.email || "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (isSignup && (name.length < 2 || name.length > 60)) {
      setMessageType("error");
      setMessage("Name must be between 2 and 60 characters.");
      return;
    }

    // Admin login mein email required nahi.
    if (!isAdminLogin && !email) {
      setMessageType("error");
      setMessage("Please enter your email address.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setMessageType("error");
      setMessage("Password must contain 8 to 128 characters.");
      return;
    }

    if (isSignup && password !== formData.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = isSignup
        ? await authAPI.register({ name, email, password })
        : isAdminLogin
          ? await authAPI.adminLogin({ password })
          : await authAPI.login({ email, password });

      const responseData = result?.data || result;

      if (!responseData?.user || typeof responseData.user !== "object") {
        throw new Error("Authentication failed. Invalid server response.");
      }

      if (!isSignup) {
        if (!responseData.token || !responseData.user.role) {
          throw new Error("Login failed. Token or user role missing.");
        }

        if (isAdminLogin && responseData.user.role !== "ADMIN") {
          throw new Error("Administrator access required.");
        }

        const authenticated = saveAuthSession(
          result,
          isAdminLogin || rememberMe
        );

        if (!authenticated) {
          throw new Error("Unable to save your login session.");
        }

        if (isAdminLogin || responseData.user.role === "ADMIN") {
          navigate("/admin", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }

        return;
      }

      navigate("/login", {
        replace: true,
        state: {
          registered: true,
          email,
        },
      });
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <main className="auth-page auth-dark">
        <div className="auth-background-glow auth-glow-one"></div>
        <div className="auth-background-glow auth-glow-two"></div>

        <div className="auth-wrapper">
          <div className="auth-intro">
            <span className="auth-eyebrow">
              <span className="auth-eyebrow-dot"></span>
              NEXORA WORKSPACE
            </span>

            <h1>
              {isSignup ? (
                <>
                  Your next chapter <span>starts here.</span>
                </>
              ) : (
                <>
                  Welcome back <span>to NEXORA.</span>
                </>
              )}
            </h1>

            <p>
              {isSignup
                ? "Create your account and bring your projects, team and ideas together in one intelligent workspace."
                : "Sign in to continue your work, manage your projects and keep everything moving forward."}
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <span className="auth-benefit-icon">01</span>
                <div>
                  <strong>One connected workspace</strong>
                  <small>Everything you need in one place.</small>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">02</span>
                <div>
                  <strong>Work smarter, every day</strong>
                  <small>Keep your workflow organized.</small>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">03</span>
                <div>
                  <strong>Built for what's next</strong>
                  <small>A workspace that grows with you.</small>
                </div>
              </div>
            </div>

            <div className="auth-decoration">
              {Array.from({ length: 7 }).map((_, index) => (
                <span key={index}></span>
              ))}
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <Link to="/" className="auth-logo">
                <span className="auth-logo-icon">N</span>
                NEXORA<span>.</span>
              </Link>

              <span className="auth-secure-label">
                <span className="auth-secure-dot"></span>
                Secure Account Access
              </span>
            </div>

            <div className="auth-form-heading">
              <h2>
                {isSignup
                  ? "Create an account"
                  : isAdminLogin
                    ? "Admin sign in"
                    : "Welcome back"}
              </h2>

              <p>
                {isAdminLogin
                  ? "Enter your administrator password to continue."
                  : isSignup
                    ? "Enter your details to get started."
                    : "Enter your details to access your workspace."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {isSignup && (
                <div className="auth-field">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    minLength={2}
                    maxLength={60}
                    required
                  />
                </div>
              )}

              {!isAdminLogin && (
                <div className="auth-field">
                  <label htmlFor="auth-email">Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-password">
                  {isAdminLogin ? "Admin Password" : "Password"}
                </label>

                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={
                      isAdminLogin
                        ? "Enter admin password"
                        : "Enter your password"
                    }
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="auth-show-password"
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {isSignup && (
                <div className="auth-field">
                  <label htmlFor="auth-confirm-password">
                    Confirm Password
                  </label>

                  <div className="auth-password-wrap">
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />

                    <button
                      type="button"
                      className="auth-show-password"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              )}

              {!isSignup && !isAdminLogin && (
                <div className="auth-form-options">
                  <label className="auth-remember">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    Remember me
                  </label>

                  <Link to="/forgot-password" className="auth-forgot-link">
                    Forgot password?
                  </Link>
                </div>
              )}

              {isSignup && (
                <p className="auth-terms">
                  By creating an account, you agree to our{" "}
                  <Link to="/contact">Terms</Link> and{" "}
                  <Link to="/contact">Privacy Policy</Link>.
                </p>
              )}

              {message && (
                <div
                  role="alert"
                  aria-live="polite"
                  className={`auth-message auth-message-${messageType}`}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create Account"
                    : isAdminLogin
                      ? "Admin Log In"
                      : "Log In"}
              </button>
            </form>

            <div className="auth-switch">
              {isAdminLogin ? (
                <Link to="/login">Return to user login</Link>
              ) : isSignup ? (
                <>
                  Already have an account?
                  <Link to="/login"> Log In</Link>
                </>
              ) : (
                <>
                  Don't have an account?
                  <Link to="/signup"> Create Account</Link>
                </>
              )}
            </div>

            <div className="auth-card-footer">
              <span>© {new Date().getFullYear()} NEXORA</span>
              <span>Crafted for what's next</span>
            </div>
          </div>
        </div>
      </main>
    </PageLayout>
  );
}

export default AuthPage;
