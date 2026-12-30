
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  ChevronRight,
  Clock3,
  Cpu,
  Droplets,
  Gauge,
  Leaf,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";

import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

import "./AdminDashboard.css";

const devices = [
  {
    id: "GYS-1001",
    company: "AquaHeat Technologies",
    location: "Hyderabad",
    temperature: "48.5°C",
    pressure: "2.1 bar",
    status: "Online",
    updated: "2 min ago",
  },
  {
    id: "GYS-1002",
    company: "ThermoCare Solutions",
    location: "Secunderabad",
    temperature: "54.2°C",
    pressure: "2.4 bar",
    status: "Online",
    updated: "1 min ago",
  },
  {
    id: "GYS-1003",
    company: "PureHeat Systems",
    location: "Warangal",
    temperature: "68.4°C",
    pressure: "3.8 bar",
    status: "Warning",
    updated: "3 min ago",
  },
  {
    id: "GYS-1004",
    company: "SafeFlow Industries",
    location: "Hyderabad",
    temperature: "—",
    pressure: "—",
    status: "Offline",
    updated: "34 min ago",
  },
];

const activities = [
  {
    title: "New company registered",
    detail: "Vertex Appliances",
    time: "10:30 AM",
    type: "success",
  },
  {
    title: "Device alert detected",
    detail: "GYS-1003 - High temperature",
    time: "10:18 AM",
    type: "warning",
  },
  {
    title: "Maintenance scheduled",
    detail: "GYS-1002 inspection",
    time: "09:45 AM",
    type: "info",
  },
];

const quickLinks = [
  { label: "Companies", icon: Building2, path: "/admin/companies" },
  { label: "Users", icon: Users, path: "/admin/users" },
  { label: "Devices", icon: Cpu, path: "/admin/devices" },
  { label: "Alerts", icon: Bell, path: "/admin/alerts" },
  { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  { label: "Settings", icon: Wrench, path: "/admin/system" },
];

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", icon: Gauge, path: "/admin/dashboard" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Companies", icon: Building2, path: "/admin/companies" },
      { label: "Users", icon: Users, path: "/admin/users" },
      { label: "Devices", icon: Cpu, path: "/admin/devices" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Safety Alerts", icon: ShieldCheck, path: "/admin/alerts" },
      { label: "Maintenance", icon: Wrench, path: "/admin/maintenance" },
      { label: "Daily Updates", icon: Clock3, path: "/admin/daily-updates" },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      { label: "Reports", icon: BarChart3, path: "/admin/reports" },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      { label: "Settings", icon: Activity, path: "/admin/system" },
    ],
  },
];

function MetricCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="ggd-metric-card">
      <div className={`ggd-metric-icon ${tone}`}>
        <Icon size={23} />
      </div>
      <div className="ggd-metric-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <p>{note}</p>
      </div>
    </article>
  );
}

function StatusPill({ status }) {
  return (
    <span className={`ggd-status ggd-status-${status.toLowerCase()}`}>
      <span />
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
    setNotificationsOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  return (
    <div className="ggd-app">
      {menuOpen && (
        <button
          className="ggd-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`ggd-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="ggd-brand">
          <div className="ggd-brand-icon">
            <Droplets size={27} />
          </div>
          <div>
            <strong>GEYSERGUARD</strong>
            <span>HOME MONITORING</span>
          </div>
          <button
            className="ggd-sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="ggd-navigation">
          {menuGroups.map((group) => (
            <div className="ggd-nav-group" key={group.title}>
              <span className="ggd-nav-heading">{group.title}</span>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.path === "/admin/dashboard";

                return (
                  <button
                    key={item.path}
                    className={`ggd-nav-link ${active ? "active" : ""}`}
                    onClick={() => goTo(item.path)}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="ggd-sidebar-bottom">
          <div className="ggd-admin-profile">
            <div className="ggd-avatar">AD</div>
            <div>
              <strong>Administrator</strong>
              <span>Platform Manager</span>
            </div>
          </div>

          <button className="ggd-signout" onClick={handleLogout}>
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="ggd-main">
        <header className="ggd-topbar">
          <div className="ggd-topbar-title">
            <button
              className="ggd-menu-toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <strong>GEYSERGUARD</strong>
              <span>Administration Dashboard</span>
            </div>
          </div>

          <div className="ggd-topbar-actions">
            <div className="ggd-system-status">
              <span />
              System Operational
            </div>

            <div className="ggd-notification-wrap">
              <button
                className="ggd-notification-button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span>3</span>
              </button>

              {notificationsOpen && (
                <div className="ggd-notification-popover">
                  <strong>Notifications</strong>
                  <p>GYS-1003 has a high temperature warning.</p>
                  <p>One device is currently offline.</p>
                  <p>A maintenance task is scheduled.</p>
                </div>
              )}
            </div>

            <div className="ggd-top-admin">
              <div className="ggd-avatar small">AD</div>
              <div>
                <strong>Administrator</strong>
                <span>Platform Admin</span>
              </div>
            </div>
          </div>
        </header>

        <div className="ggd-content">
          {/* DARK EMERALD WELCOME BANNER */}
          <section className="ggd-welcome">
            <div className="ggd-welcome-content">
              <span className="ggd-eyebrow">
                ADMINISTRATION OVERVIEW
              </span>

              <h1>Welcome to GEYSERGUARD</h1>

              <p>
                Monitor connected geysers, manage devices and maintain
                platform safety from one intelligent workspace.
              </p>

              <div className="ggd-welcome-features">
                <span>SMART MONITORING</span>
                <span className="ggd-feature-divider">•</span>
                <span>DEVICE MANAGEMENT</span>
                <span className="ggd-feature-divider">•</span>
                <span>PLATFORM SAFETY</span>
              </div>
            </div>

            <div className="ggd-welcome-visual">
              <div className="ggd-welcome-circle ggd-circle-one" />
              <div className="ggd-welcome-circle ggd-circle-two" />

              <div className="ggd-welcome-icon">
                <Droplets size={58} strokeWidth={1.5} />
                <Leaf size={27} strokeWidth={1.6} />
              </div>
            </div>
          </section>

          <section className="ggd-metrics">
            <MetricCard
              icon={Building2}
              label="Registered Companies"
              value="48"
              note="Across the platform"
              tone="teal"
            />
            <MetricCard
              icon={Users}
              label="Total Users"
              value="1,250"
              note="Registered accounts"
              tone="blue"
            />
            <MetricCard
              icon={Droplets}
              label="Connected Devices"
              value="980"
              note="Monitoring units"
              tone="aqua"
            />
            <MetricCard
              icon={ShieldCheck}
              label="Safety Alerts"
              value="24"
              note="Require attention"
              tone="green"
            />
          </section>

          <section className="ggd-overview-grid">
            <article className="ggd-panel ggd-network-panel">
              <div className="ggd-panel-heading">
                <div className="ggd-panel-title">
                  <Wifi size={23} />
                  <h2>Network Health</h2>
                </div>
                <span className="ggd-live">Demo status</span>
              </div>

              <div className="ggd-network-content">
                <div className="ggd-network-ring">
                  <strong>94.4%</strong>
                  <span>Connected</span>
                </div>

                <div className="ggd-network-stats">
                  <div>
                    <span className="dot connected" />
                    <div>
                      <span>Connected Devices</span>
                      <strong>925</strong>
                    </div>
                  </div>

                  <div>
                    <span className="dot disconnected" />
                    <div>
                      <span>Disconnected Devices</span>
                      <strong>55</strong>
                    </div>
                  </div>
                </div>
              </div>

              <p className="ggd-panel-footnote">
                <WifiOff size={14} />
                Communication status across registered devices.
              </p>
            </article>

            <article className="ggd-panel">
              <div className="ggd-panel-heading">
                <div className="ggd-panel-title">
                  <ShieldCheck size={23} />
                  <h2>Safety Intelligence</h2>
                </div>

                <button
                  className="ggd-text-link"
                  onClick={() => goTo("/admin/alerts")}
                >
                  View All <ChevronRight size={16} />
                </button>
              </div>

              <div className="ggd-alert-box critical">
                <AlertTriangle size={22} />
                <div>
                  <strong>Critical Events</strong>
                  <span>Require urgent review</span>
                </div>
                <b>04</b>
              </div>

              <div className="ggd-alert-box warning">
                <AlertTriangle size={22} />
                <div>
                  <strong>Warnings</strong>
                  <span>Require assessment</span>
                </div>
                <b>20</b>
              </div>

              <div className="ggd-unresolved">
                <span>Total Unresolved Events</span>
                <strong>24</strong>
              </div>
            </article>

            <article className="ggd-panel">
              <div className="ggd-panel-heading">
                <div className="ggd-panel-title">
                  <Clock3 size={23} />
                  <h2>Recent Activity</h2>
                </div>

                <button
                  className="ggd-text-link"
                  onClick={() => goTo("/admin/daily-updates")}
                >
                  View All <ChevronRight size={16} />
                </button>
              </div>

              <div className="ggd-activity-list">
                {activities.map((activity) => (
                  <div className="ggd-activity-item" key={activity.title}>
                    <div className={`ggd-activity-marker ${activity.type}`} />
                    <div className="ggd-activity-copy">
                      <strong>{activity.title}</strong>
                      <span>{activity.detail}</span>
                    </div>
                    <time>{activity.time}</time>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="ggd-bottom-grid">
            <article className="ggd-panel ggd-device-panel">
              <div className="ggd-panel-heading">
                <div className="ggd-panel-title">
                  <Cpu size={23} />
                  <div>
                    <h2>Geyser Device Registry</h2>
                    <span>Sample device readings and status</span>
                  </div>
                </div>

                <button
                  className="ggd-register-button"
                  onClick={() => goTo("/admin/devices")}
                >
                  View Devices <span>＋</span>
                </button>
              </div>

              <div className="ggd-table-wrap">
                <table className="ggd-device-table">
                  <thead>
                    <tr>
                      <th>DEVICE ID</th>
                      <th>COMPANY</th>
                      <th>LOCATION</th>
                      <th>TEMPERATURE</th>
                      <th>PRESSURE</th>
                      <th>STATUS</th>
                      <th>LAST UPDATE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {devices.map((device) => (
                      <tr key={device.id}>
                        <td><strong>{device.id}</strong></td>
                        <td>{device.company}</td>
                        <td>{device.location}</td>
                        <td>{device.temperature}</td>
                        <td>{device.pressure}</td>
                        <td><StatusPill status={device.status} /></td>
                        <td>{device.updated}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="ggd-demo-warning">
                Demo readings only. Actual measurements require sensor
                and backend integration.
              </p>
            </article>

            <article className="ggd-panel ggd-quick-panel">
              <div className="ggd-panel-heading">
                <div className="ggd-panel-title">
                  <Activity size={22} />
                  <h2>Quick Access</h2>
                </div>
              </div>

              <div className="ggd-quick-grid">
                {quickLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.path}
                      onClick={() => goTo(item.path)}
                    >
                      <Icon size={23} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          </section>

          <footer className="ggd-footer">
            <span>
              GEYSERGUARD · Intelligent Monitoring. Proactive Protection.
            </span>
            <span>Administration Workspace · Demo data</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
