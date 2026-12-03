
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  ChartNoAxesCombined,
  Eye,
  RefreshCw,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Globe,
  Activity,
  Save,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./AdminDashboard.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getStoredAuth() {
  return (
    localStorage.getItem("nexora-token") ||
    sessionStorage.getItem("nexora-token")
  );
}

async function adminRequest(endpoint, token, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Backend se connection nahi ho saka. Server check karein.");
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    const error = new Error(
      result.message ||
        (response.status === 403
          ? "Aapko Admin access nahi hai."
          : `Request failed (${response.status})`)
    );

    error.status = response.status;
    throw error;
  }

  return result;
}

const initialCMSForm = {
  slug: "",
  title: "",
  content: '{\n  "heading": "",\n  "description": ""\n}',
  isPublished: false,
};

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="nexora-admin-stat">
      <div className="nexora-admin-stat-icon">
        <Icon size={21} />
      </div>

      <div>
        <span className="nexora-admin-stat-label">{label}</span>
        <strong>{Number(value || 0).toLocaleString()}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [overview, setOverview] = useState({});
  const [users, setUsers] = useState([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPages, setUsersPages] = useState(1);
  const [usersTotal, setUsersTotal] = useState(0);

  const [cmsPages, setCmsPages] = useState([]);

  const [analytics, setAnalytics] = useState({
    totalVisits: 0,
    authenticatedVisits: 0,
    anonymousVisits: 0,
    countries: [],
    topPages: [],
  });

  const [visitors, setVisitors] = useState([]);
  const [visitorsTotal, setVisitorsTotal] = useState(0);
  const [visitorsPage, setVisitorsPage] = useState(1);
  const [visitorsPages, setVisitorsPages] = useState(1);

  const [cmsForm, setCmsForm] = useState(initialCMSForm);
  const [editingCMSId, setEditingCMSId] = useState(null);
  const [cmsSaving, setCmsSaving] = useState(false);
  const [showCMSForm, setShowCMSForm] = useState(false);

  const [busyUserId, setBusyUserId] = useState("");

  const loadOverview = useCallback(async (authToken) => {
    const result = await adminRequest("/admin/overview", authToken);
    setOverview(result.overview || {});
  }, []);

  const loadUsers = useCallback(async (authToken, page = 1) => {
    const result = await adminRequest(
      `/admin/users?page=${page}&limit=20`,
      authToken
    );

    setUsers(result.users || []);
    setUsersPage(result.page || page);
    setUsersPages(Math.max(1, result.pages || 1));
    setUsersTotal(result.total || 0);
  }, []);

  const loadCMS = useCallback(async (authToken) => {
    const result = await adminRequest("/admin/cms", authToken);
    setCmsPages(result.pages || []);
  }, []);

  const loadAnalytics = useCallback(async (authToken) => {
    const result = await adminRequest("/admin/analytics", authToken);
    setAnalytics(result.analytics || {});
  }, []);

  const loadVisitors = useCallback(async (authToken, page = 1) => {
    const result = await adminRequest(
      `/admin/visitors?page=${page}&limit=30`,
      authToken
    );

    setVisitors(result.visitors || []);
    setVisitorsTotal(result.total || 0);
    setVisitorsPage(result.page || page);

    setVisitorsPages(
      Math.max(1, Math.ceil((result.total || 0) / (result.limit || 30)))
    );
  }, []);

  const loadAll = useCallback(
    async (authToken) => {
      setError("");
      setNotice("");

      await Promise.all([
        loadOverview(authToken),
        loadUsers(authToken, usersPage),
        loadCMS(authToken),
        loadAnalytics(authToken),
        loadVisitors(authToken, visitorsPage),
      ]);
    },
    [
      loadOverview,
      loadUsers,
      loadCMS,
      loadAnalytics,
      loadVisitors,
      usersPage,
      visitorsPage,
    ]
  );

  useEffect(() => {
    const authToken = getStoredAuth();

    if (!authToken) {
      navigate("/admin/login", { replace: true });
      return;
    }

    setToken(authToken);

    loadAll(authToken)
      .catch((err) => {
        if (
          err.status === 401 ||
          err.status === 403 ||
          /expired|Admin access/i.test(err.message)
        ) {
          localStorage.removeItem("nexora-token");
          sessionStorage.removeItem("nexora-token");
          localStorage.removeItem("nexora-user");
          sessionStorage.removeItem("nexora-user");

          navigate("/admin/login", {
            replace: true,
            state: { message: err.message },
          });

          return;
        }

        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [navigate, loadAll]);

  const refreshDashboard = async () => {
    if (!token) return;

    setRefreshing(true);

    try {
      await loadAll(token);
      setNotice("Dashboard data refresh ho gaya.");
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setError("");
    setNotice("");
  };

  const logout = () => {
    localStorage.removeItem("nexora-token");
    sessionStorage.removeItem("nexora-token");
    localStorage.removeItem("nexora-user");
    sessionStorage.removeItem("nexora-user");

    navigate("/admin/login", { replace: true });
  };

  const updateUser = async (userId, changes) => {
    setBusyUserId(userId);
    setError("");
    setNotice("");

    try {
      await adminRequest(`/admin/users/${userId}`, token, {
        method: "PATCH",
        body: JSON.stringify(changes),
      });

      await loadUsers(token, usersPage);
      await loadOverview(token);

      setNotice("User account successfully update ho gaya.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyUserId("");
    }
  };

  const openNewCMS = () => {
    setEditingCMSId(null);
    setCmsForm(initialCMSForm);
    setShowCMSForm(true);
    setError("");
  };

  const openEditCMS = (page) => {
    setEditingCMSId(page.id);

    let contentText = "";

    try {
      contentText =
        typeof page.content === "string"
          ? JSON.stringify(JSON.parse(page.content), null, 2)
          : JSON.stringify(page.content ?? {}, null, 2);
    } catch {
      contentText = JSON.stringify(page.content ?? {}, null, 2);
    }

    setCmsForm({
      slug: page.slug || "",
      title: page.title || "",
      content: contentText,
      isPublished: Boolean(page.isPublished),
    });

    setShowCMSForm(true);
    setError("");
  };

  const saveCMS = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    let parsedContent;

    try {
      parsedContent = JSON.parse(cmsForm.content);
    } catch {
      setError("CMS content valid JSON hona chahiye.");
      return;
    }

    const payload = {
      slug: cmsForm.slug.trim().toLowerCase(),
      title: cmsForm.title.trim(),
      content: parsedContent,
      isPublished: cmsForm.isPublished,
    };

    setCmsSaving(true);

    try {
      const endpoint = editingCMSId
        ? `/admin/cms/${editingCMSId}`
        : "/admin/cms";

      await adminRequest(endpoint, token, {
        method: editingCMSId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      await Promise.all([loadCMS(token), loadOverview(token)]);

      setShowCMSForm(false);
      setEditingCMSId(null);
      setCmsForm(initialCMSForm);

      setNotice(
        editingCMSId
          ? "CMS page update ho gaya."
          : "CMS page create ho gaya."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCmsSaving(false);
    }
  };

  const deleteCMS = async (page) => {
    const confirmed = window.confirm(
      `"${page.title}" page permanently delete karna hai?`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await adminRequest(`/admin/cms/${page.id}`, token, {
        method: "DELETE",
      });

      await Promise.all([loadCMS(token), loadOverview(token)]);
      setNotice("CMS page delete ho gaya.");
    } catch (err) {
      setError(err.message);
    }
  };

  const togglePublish = async (page) => {
    try {
      await adminRequest(`/admin/cms/${page.id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: !page.isPublished }),
      });

      await loadCMS(token);

      setNotice(
        page.isPublished
          ? "Page unpublish ho gaya."
          : "Page publish ho gaya."
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const navigation = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "cms", label: "CMS Manager", icon: FileText },
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
    { id: "visitors", label: "Visitors", icon: Eye },
  ];

  if (loading) {
    return (
      <div className="nexora-admin-loading">
        <div className="nexora-admin-spinner" />
        <p>NEXORA Admin Dashboard load ho raha hai...</p>
      </div>
    );
  }

  return (
    <div className="nexora-admin-shell theme-dark">
      <aside
        className={`nexora-admin-sidebar ${
          mobileMenuOpen ? "is-open" : ""
        }`}
      >
        <div className="nexora-admin-brand">
          <div className="nexora-admin-brand-mark">N</div>

          <div>
            <strong>NEXORA</strong>
            <span>ADMIN CONTROL</span>
          </div>

          <button
            type="button"
            className="nexora-admin-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nexora-admin-side-label">WORKSPACE</div>

        <nav className="nexora-admin-nav">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={activeTab === id ? "active" : ""}
              onClick={() => changeTab(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {activeTab === id && <i />}
            </button>
          ))}
        </nav>

        <div className="nexora-admin-sidebar-bottom">
          <div className="nexora-admin-secure">
            <ShieldCheck size={19} />

            <div>
              <strong>Protected Area</strong>
              <span>Admin access only</span>
            </div>
          </div>

          <button
            type="button"
            className="nexora-admin-logout"
            onClick={logout}
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="nexora-admin-overlay"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="nexora-admin-main">
        <header className="nexora-admin-topbar">
          <div className="nexora-admin-topbar-left">
            <button
              type="button"
              className="nexora-admin-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="nexora-admin-eyebrow">
                NEXORA MANAGEMENT
              </span>

              <h1>
                {navigation.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="nexora-admin-topbar-actions">
            <span className="nexora-admin-live">
              <i />
              System connected
            </span>

            <button
              type="button"
              className="nexora-admin-refresh"
              onClick={refreshDashboard}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "is-spinning" : ""}
              />
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>
        </header>

        <section className="nexora-admin-content">
          {error && (
            <div className="nexora-admin-alert error">
              {error}

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {notice && (
            <div className="nexora-admin-alert success">
              {notice}

              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <>
              <div className="nexora-admin-welcome">
                <div>
                  <span className="nexora-admin-eyebrow">
                    CONTROL CENTER
                  </span>

                  <h2>Welcome to NEXORA Admin</h2>

                  <p>
                    Platform activity, users aur website content yahan se
                    manage karein.
                  </p>
                </div>

                <div className="nexora-admin-welcome-icon">
                  <ShieldCheck size={34} />
                </div>
              </div>

              <div className="nexora-admin-stats-grid">
                <StatCard
                  icon={Users}
                  label="Total Users"
                  value={overview.users}
                  detail="Registered accounts"
                />

                <StatCard
                  icon={Activity}
                  label="Active Users"
                  value={overview.activeUsers}
                  detail="Currently enabled accounts"
                />

                <StatCard
                  icon={LayoutDashboard}
                  label="Projects"
                  value={overview.projects}
                  detail="Platform projects"
                />

                <StatCard
                  icon={FileText}
                  label="Tasks"
                  value={overview.tasks}
                  detail="Total tasks created"
                />

                <StatCard
                  icon={Eye}
                  label="Website Visits"
                  value={overview.visitors}
                  detail="Recorded visits"
                />

                <StatCard
                  icon={Globe}
                  label="CMS Pages"
                  value={overview.cmsPages}
                  detail="Managed content pages"
                />
              </div>

              <div className="nexora-admin-panel">
                <div className="nexora-admin-panel-heading">
                  <div>
                    <h3>Quick actions</h3>
                    <p>Common admin operations</p>
                  </div>
                </div>

                <div className="nexora-admin-quick-actions">
                  <button
                    type="button"
                    onClick={() => changeTab("users")}
                  >
                    <Users size={20} />
                    Manage users
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      changeTab("cms");
                      openNewCMS();
                    }}
                  >
                    <Plus size={20} />
                    Create CMS page
                  </button>

                  <button
                    type="button"
                    onClick={() => changeTab("analytics")}
                  >
                    <ChartNoAxesCombined size={20} />
                    View analytics
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "users" && (
            <div className="nexora-admin-panel">
              <div className="nexora-admin-panel-heading">
                <div>
                  <h3>User management</h3>
                  <p>{usersTotal.toLocaleString()} registered accounts</p>
                </div>
              </div>

              <div className="nexora-admin-table-wrap">
                <table className="nexora-admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Verified</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="nexora-admin-user-cell">
                            <div className="nexora-admin-avatar">
                              {(user.name || user.email || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <strong>
                                {user.name || "Unnamed user"}
                              </strong>
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`nexora-admin-role ${
                              user.role === "ADMIN" ? "admin" : ""
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`nexora-admin-status ${
                              user.isActive ? "active" : "inactive"
                            }`}
                          >
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>{user.isVerified ? "Yes" : "No"}</td>

                        <td>{formatDate(user.createdAt)}</td>

                        <td>
                          <div className="nexora-admin-row-actions">
                            <button
                              type="button"
                              className={`nexora-admin-action-btn ${
                                user.isActive ? "danger" : "success"
                              }`}
                              disabled={busyUserId === user.id}
                              onClick={() =>
                                updateUser(user.id, {
                                  isActive: !user.isActive,
                                })
                              }
                            >
                              {busyUserId === user.id
                                ? "Updating..."
                                : user.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>

                            <button
                              type="button"
                              className="nexora-admin-action-btn role"
                              disabled={busyUserId === user.id}
                              onClick={() =>
                                updateUser(user.id, {
                                  role:
                                    user.role === "ADMIN" ? "USER" : "ADMIN",
                                })
                              }
                            >
                              {user.role === "ADMIN"
                                ? "Make user"
                                : "Make admin"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {users.length === 0 && (
                      <tr>
                        <td colSpan="6" className="nexora-admin-empty">
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="nexora-admin-pagination">
                <span>
                  Page {usersPage} of {usersPages}
                </span>

                <div>
                  <button
                    type="button"
                    disabled={usersPage <= 1}
                    onClick={() => loadUsers(token, usersPage - 1)}
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={usersPage >= usersPages}
                    onClick={() => loadUsers(token, usersPage + 1)}
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "cms" && (
            <div className="nexora-admin-panel">
              <div className="nexora-admin-panel-heading">
                <div>
                  <h3>CMS content manager</h3>
                  <p>
                    Create and manage website content without editing code.
                  </p>
                </div>

                <button
                  type="button"
                  className="nexora-admin-primary"
                  onClick={openNewCMS}
                >
                  <Plus size={17} />
                  New page
                </button>
              </div>

              {showCMSForm && (
                <form
                  className="nexora-admin-cms-form"
                  onSubmit={saveCMS}
                >
                  <div className="nexora-admin-form-heading">
                    <h4>
                      {editingCMSId ? "Edit CMS page" : "Create CMS page"}
                    </h4>

                    <button
                      type="button"
                      onClick={() => setShowCMSForm(false)}
                      aria-label="Close form"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <label>
                    Page title

                    <input
                      value={cmsForm.title}
                      onChange={(e) =>
                        setCmsForm({
                          ...cmsForm,
                          title: e.target.value,
                        })
                      }
                      placeholder="Example: About NEXORA"
                      minLength={2}
                      maxLength={150}
                      required
                    />
                  </label>

                  <label>
                    URL slug

                    <input
                      value={cmsForm.slug}
                      onChange={(e) =>
                        setCmsForm({
                          ...cmsForm,
                          slug: e.target.value
                            .toLowerCase()
                            .replace(/\s+/g, "-"),
                        })
                      }
                      placeholder="about-nexora"
                      pattern="[a-z0-9-]+"
                      minLength={2}
                      maxLength={100}
                      required
                    />

                    <small>
                      Lowercase letters, numbers aur hyphens only.
                    </small>
                  </label>

                  <label>
                    Page content (JSON)

                    <textarea
                      value={cmsForm.content}
                      onChange={(e) =>
                        setCmsForm({
                          ...cmsForm,
                          content: e.target.value,
                        })
                      }
                      rows={10}
                      spellCheck="false"
                      required
                    />

                    <small>
                      Valid JSON likhein. Example: {"{ \"heading\": \"Hello\" }"}
                    </small>
                  </label>

                  <label className="nexora-admin-publish-check">
                    <input
                      type="checkbox"
                      checked={cmsForm.isPublished}
                      onChange={(e) =>
                        setCmsForm({
                          ...cmsForm,
                          isPublished: e.target.checked,
                        })
                      }
                    />
                    Publish this page
                  </label>

                  <div className="nexora-admin-form-actions">
                    <button
                      type="button"
                      className="nexora-admin-secondary"
                      onClick={() => setShowCMSForm(false)}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="nexora-admin-primary"
                      disabled={cmsSaving}
                    >
                      <Save size={17} />
                      {cmsSaving ? "Saving..." : "Save page"}
                    </button>
                  </div>
                </form>
              )}

              <div className="nexora-admin-cms-list">
                {cmsPages.map((page) => (
                  <div className="nexora-admin-cms-item" key={page.id}>
                    <div className="nexora-admin-cms-info">
                      <div className="nexora-admin-cms-icon">
                        <FileText size={20} />
                      </div>

                      <div>
                        <strong>{page.title}</strong>
                        <span>/{page.slug}</span>
                        <small>
                          Updated {formatDate(page.updatedAt)}
                        </small>
                      </div>
                    </div>

                    <div className="nexora-admin-cms-actions">
                      <span
                        className={`nexora-admin-status ${
                          page.isPublished ? "active" : "inactive"
                        }`}
                      >
                        {page.isPublished ? "Published" : "Draft"}
                      </span>

                      <button
                        type="button"
                        onClick={() => togglePublish(page)}
                      >
                        {page.isPublished ? "Unpublish" : "Publish"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditCMS(page)}
                        aria-label="Edit page"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="danger"
                        onClick={() => deleteCMS(page)}
                        aria-label="Delete page"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {cmsPages.length === 0 && (
                  <div className="nexora-admin-empty-block">
                    No CMS pages yet. Create your first page.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <>
              <div className="nexora-admin-stats-grid analytics">
                <StatCard
                  icon={Eye}
                  label="Total visits"
                  value={analytics.totalVisits}
                  detail="All recorded visits"
                />

                <StatCard
                  icon={Users}
                  label="Authenticated"
                  value={analytics.authenticatedVisits}
                  detail="Visits linked to accounts"
                />

                <StatCard
                  icon={Globe}
                  label="Anonymous"
                  value={analytics.anonymousVisits}
                  detail="Visits without an account"
                />
              </div>

              <div className="nexora-admin-analytics-grid">
                <div className="nexora-admin-panel">
                  <div className="nexora-admin-panel-heading">
                    <div>
                      <h3>Visits by country</h3>
                      <p>Country-level visitor distribution</p>
                    </div>
                  </div>

                  {(analytics.countries || []).length === 0 ? (
                    <div className="nexora-admin-empty-block">
                      No country data available.
                    </div>
                  ) : (
                    <div className="nexora-admin-ranking-list">
                      {analytics.countries.map((item) => (
                        <div
                          className="nexora-admin-ranking-item"
                          key={item.country}
                        >
                          <span>{item.country || "Unknown"}</span>
                          <strong>
                            {Number(item.visits || 0).toLocaleString()}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="nexora-admin-panel">
                  <div className="nexora-admin-panel-heading">
                    <div>
                      <h3>Top pages</h3>
                      <p>Most visited website paths</p>
                    </div>
                  </div>

                  {(analytics.topPages || []).length === 0 ? (
                    <div className="nexora-admin-empty-block">
                      No page data available.
                    </div>
                  ) : (
                    <div className="nexora-admin-ranking-list">
                      {analytics.topPages.map((item) => (
                        <div
                          className="nexora-admin-ranking-item"
                          key={item.path}
                        >
                          <span>{item.path || "/"}</span>
                          <strong>
                            {Number(item.visits || 0).toLocaleString()}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === "visitors" && (
            <div className="nexora-admin-panel">
              <div className="nexora-admin-panel-heading">
                <div>
                  <h3>Recent visitor activity</h3>
                  <p>
                    {visitorsTotal.toLocaleString()} recorded visits
                  </p>
                </div>
              </div>

              <div className="nexora-admin-table-wrap">
                <table className="nexora-admin-table">
                  <thead>
                    <tr>
                      <th>Visitor</th>
                      <th>Country</th>
                      <th>Page</th>
                      <th>Timezone</th>
                      <th>Referrer</th>
                      <th>Visit time</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visitors.map((visitor) => (
                      <tr key={visitor.id}>
                        <td>
                          {visitor.user ? (
                            <div className="nexora-admin-user-cell">
                              <div className="nexora-admin-avatar">
                                {(
                                  visitor.user.name ||
                                  visitor.user.email ||
                                  "U"
                                )
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <strong>
                                  {visitor.user.name || "Unnamed user"}
                                </strong>
                                <span>{visitor.user.email}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="nexora-admin-anonymous">
                              Anonymous visitor
                            </span>
                          )}
                        </td>

                        <td>{visitor.country || "Unknown"}</td>
                        <td className="nexora-admin-path">
                          {visitor.path || "—"}
                        </td>
                        <td>{visitor.timezone || "—"}</td>

                        <td className="nexora-admin-referrer">
                          {visitor.referrer || "Direct"}
                        </td>

                        <td>{formatDate(visitor.visitedAt)}</td>
                      </tr>
                    ))}

                    {visitors.length === 0 && (
                      <tr>
                        <td colSpan="6" className="nexora-admin-empty">
                          No visitor records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="nexora-admin-pagination">
                <span>
                  Page {visitorsPage} of {visitorsPages}
                </span>

                <div>
                  <button
                    type="button"
                    disabled={visitorsPage <= 1}
                    onClick={() =>
                      loadVisitors(token, visitorsPage - 1)
                    }
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={visitorsPage >= visitorsPages}
                    onClick={() =>
                      loadVisitors(token, visitorsPage + 1)
                    }
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <footer className="nexora-admin-footer">
            <span>© {new Date().getFullYear()} NEXORA</span>

            <span>
              <ShieldCheck size={14} />
              Secure Admin Console
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
