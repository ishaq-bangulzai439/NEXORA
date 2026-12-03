
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Dashboard from "../components/dashboard/Dashboard";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const verifySession = async () => {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("nexora-token") ||
        sessionStorage.getItem("nexora-token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/users/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
            signal: controller.signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("nexora-token");
          sessionStorage.removeItem("nexora-token");
          localStorage.removeItem("nexora-user");
          sessionStorage.removeItem("nexora-user");

          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok || !data.success || !data.user) {
          throw new Error(
            data.message || "Unable to load your profile."
          );
        }

        setUser(data.user);

        const storage = localStorage.getItem("nexora-token")
          ? localStorage
          : sessionStorage;

        storage.setItem("nexora-user", JSON.stringify(data.user));

      } catch (err) {
        if (err.name === "AbortError") return;

        setError(
          err.message || "Unable to connect to NEXORA backend."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => controller.abort();
  }, [navigate, retry]);

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <p>Loading your NEXORA workspace...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div>
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>

          <button onClick={() => setRetry((value) => value + 1)}>
            Try Again
          </button>

          <button onClick={() => navigate("/login", { replace: true })}>
            Back to Login
          </button>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <>
      <Navbar />
      <Dashboard user={user} />
    </>
  );
}

export default DashboardPage;
