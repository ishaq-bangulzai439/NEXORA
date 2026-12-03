import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  try {
    return localStorage.getItem("nexora-token") || sessionStorage.getItem("nexora-token");
  } catch {
    return null;
  }
}

export default function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    const token = getToken();
    let timezone = null;
    try { timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { /* optional browser metadata */ }

    fetch(`${API_BASE_URL}/analytics/visit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        path: `${location.pathname}${location.search}`.slice(0, 500),
        referrer: document.referrer || null,
        timezone,
      }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => { /* analytics must never interrupt navigation */ });

    return () => controller.abort();
  }, [location.pathname, location.search]);

  return null;
}
