
import "./DashboardPreview.css";

function DashboardPreview() {
  const stats = [
    {
      label: "Total Revenue",
      value: "$24,580",
      change: "+12.8%",
      icon: "↗",
    },
    {
      label: "Active Projects",
      value: "38",
      change: "+8.2%",
      icon: "◈",
    },
    {
      label: "Team Members",
      value: "124",
      change: "+5.4%",
      icon: "♧",
    },
  ];

  const activities = [
    {
      title: "Website Redesign",
      detail: "Project successfully updated",
      time: "2 min ago",
      icon: "✦",
    },
    {
      title: "New Team Member",
      detail: "Sarah joined your workspace",
      time: "18 min ago",
      icon: "♧",
    },
    {
      title: "Monthly Report",
      detail: "Your analytics report is ready",
      time: "1 hour ago",
      icon: "◈",
    },
  ];

  const bars = [35, 55, 42, 75, 48, 85, 62, 95, 70, 82, 58, 100];

  return (
    <section className="dashboard-preview-section" id="dashboard-preview-section">
      <div className="dashboard-preview-heading">
        <span className="dashboard-preview-eyebrow">
          ✦ YOUR BUSINESS COMMAND CENTER
        </span>

        <h2>
          Clarity in every move.
          <span> Control in one place.</span>
        </h2>

        <p>
          Stay on top of your business with a powerful dashboard
          that brings your important insights together.
        </p>
      </div>

      <div className="dashboard-preview-shell">
        <div className="dashboard-sidebar">
          <div className="dashboard-brand">
            <span>✦</span> NEXORA
          </div>

          <small className="dashboard-nav-label">WORKSPACE</small>

          <div className="dashboard-nav-item active">▦ Overview</div>
          <div className="dashboard-nav-item">◈ Projects</div>
          <div className="dashboard-nav-item">♧ Team</div>
          <div className="dashboard-nav-item">◷ Calendar</div>
          <div className="dashboard-nav-item">✧ AI Studio</div>

          <div className="dashboard-sidebar-bottom">
            <div className="dashboard-avatar">I</div>
            <div>
              <strong>My Workspace</strong>
              <small>Free Plan</small>
            </div>
          </div>
        </div>

        <div className="dashboard-main">
          <div className="dashboard-topbar">
            <div>
              <small>MONDAY, YOUR WORKSPACE</small>
              <h3>Welcome back!</h3>
            </div>

            <div className="dashboard-top-actions">
              <span className="dashboard-notification">♧</span>
              <span className="dashboard-user-avatar">I</span>
            </div>
          </div>

          <div className="dashboard-overview-title">
            <div>
              <h3>Overview</h3>
              <p>Here's what's happening with your business.</p>
            </div>
            <span className="dashboard-date">Last 30 days⌄</span>
          </div>

          <div className="dashboard-stat-grid">
            {stats.map((stat) => (
              <div className="dashboard-stat-card" key={stat.label}>
                <div className="dashboard-stat-top">
                  <span>{stat.label}</span>
                  <span>{stat.icon}</span>
                </div>

                <strong>{stat.value}</strong>

                <small>
                  <span>{stat.change}</span> vs last month
                </small>
              </div>
            ))}
          </div>

          <div className="dashboard-content-grid">
            <div className="dashboard-chart-card">
              <div className="dashboard-card-heading">
                <div>
                  <h4>Revenue Analytics</h4>
                  <p>Performance overview</p>
                </div>
                <span>↗ 12.8%</span>
              </div>

              <div className="dashboard-chart">
                {bars.map((height, index) => (
                  <div className="dashboard-chart-column" key={index}>
                    <span
                      style={{
                        height: `${height}%`,
                        animationDelay: `${index * 0.08}s`,
                      }}
                    ></span>
                  </div>
                ))}
              </div>

              <div className="dashboard-chart-labels">
                <span>Jan</span>
                <span>Mar</span>
                <span>May</span>
                <span>Jul</span>
                <span>Sep</span>
                <span>Dec</span>
              </div>
            </div>

            <div className="dashboard-activity-card">
              <div className="dashboard-card-heading">
                <div>
                  <h4>Recent Activity</h4>
                  <p>Latest workspace updates</p>
                </div>
                <span>•••</span>
              </div>

              <div className="dashboard-activity-list">
                {activities.map((activity) => (
                  <div
                    className="dashboard-activity-item"
                    key={activity.title}
                  >
                    <span className="dashboard-activity-icon">
                      {activity.icon}
                    </span>

                    <div>
                      <strong>{activity.title}</strong>
                      <small>{activity.detail}</small>
                      <small className="dashboard-activity-time">
                        {activity.time}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-preview-bottom">
        <span>✦</span>
        One workspace. Complete visibility. Smarter decisions.
      </div>
    </section>
  );
}

export default DashboardPreview;