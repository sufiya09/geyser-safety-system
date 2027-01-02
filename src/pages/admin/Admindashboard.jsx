
import React, { useEffect, useState } from "react";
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

import { signOut, onAuthStateChanged } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";

import { auth, db } from "../../firebase";
import { getDevices } from "./deviceData";

import "./AdminDashboard.css";

// ========================================
// QUICK LINKS
// ========================================

const quickLinks = [
  { label: "Companies", icon: Building2, path: "/admin/companies" },
  { label: "Users", icon: Users, path: "/admin/users" },
  { label: "Devices", icon: Cpu, path: "/admin/devices" },
  { label: "Alerts", icon: Bell, path: "/admin/alerts" },
  { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  { label: "Settings", icon: Wrench, path: "/admin/system" },
];

// ========================================
// SIDEBAR MENU
// ========================================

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

// ========================================
// METRIC CARD
// ========================================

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

// ========================================
// DEVICE STATUS
// ========================================

function StatusPill({ status }) {
  const safeStatus = String(status || "Unknown").toLowerCase();

  return (
    <span className={`ggd-status ggd-status-${safeStatus}`}>
      <span />
      {status || "Unknown"}
    </span>
  );
}

// ========================================
// WAIT FOR FIREBASE AUTHENTICATION
// ========================================

function waitForAuthenticatedUser() {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        unsubscribe();
        reject(error);
      }
    );
  });
}

// ========================================
// MAIN ADMIN DASHBOARD
// ========================================

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [devices, setDevices] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // LOAD FIRESTORE DASHBOARD DATA
  // ========================================

  useEffect(() => {
    let active = true;

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Wait until Firebase restores the login session
        const currentAdmin = await waitForAuthenticatedUser();

        if (!currentAdmin) {
          throw new Error(
            "No authenticated user found. Please log in again."
          );
        }

        // Get all registered user documents.
        // Inactive users are included because no status filter is applied.
        const usersSnapshot = await getDocs(
          collection(db, "users")
        );

        // Load registered geysers from users' subcollections
        const deviceList = await getDevices();

        if (!active) return;

        setTotalUsers(usersSnapshot.size);
        setDevices(deviceList);

        console.log(
          "Total user documents returned from Firestore:",
          usersSnapshot.size
        );

        console.log(
          "User document IDs:",
          usersSnapshot.docs.map((userDoc) => userDoc.id)
        );

        console.log(
          "Total registered geysers:",
          deviceList.length
        );
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (active) {
          setError(
            err.message || "Unable to load dashboard information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  // ========================================
  // CALCULATE DASHBOARD STATISTICS
  // ========================================

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineDevices = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  const unknownDevices = devices.filter(
    (device) => device.status === "Unknown"
  ).length;

  const totalDevices = devices.length;

  const connectedPercentage =
    totalDevices > 0
      ? ((onlineDevices / totalDevices) * 100).toFixed(1)
      : "0.0";

  // Count distinct companies from registered geyser records
  const registeredCompanies = new Set(
    devices
      .map((device) => String(device.company || "").trim())
      .filter(
        (company) =>
          company &&
          company !== "—" &&
          company.toLowerCase() !== "unknown"
      )
  ).size;

  // ========================================
  // NAVIGATION
  // ========================================

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
    setNotificationsOpen(false);
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
      alert("Unable to log out. Please try again.");
    }
  };

  // ========================================
  // RECENT DEVICE LIST
  // ========================================

  const recentDevices = devices.slice(0, 5);

  return (
    <div className="ggd-app">

      {menuOpen && (
        <button
          className="ggd-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* SIDEBAR */}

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

              <span className="ggd-nav-heading">
                {group.title}
              </span>

              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  item.path === "/admin/dashboard";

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

          <button
            className="ggd-signout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign Out
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="ggd-main">

        {/* TOPBAR */}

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
                onClick={() =>
                  setNotificationsOpen(!notificationsOpen)
                }
                aria-label="Notifications"
              >
                <Bell size={20} />
              </button>

              {notificationsOpen && (
                <div className="ggd-notification-popover">
                  <strong>Notifications</strong>

                  <p>
                    Dashboard notification integration is pending.
                  </p>

                  <p>
                    Visit Safety Alerts to review recorded alerts.
                  </p>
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

          {/* WELCOME BANNER */}

          <section className="ggd-welcome">

            <div className="ggd-welcome-content">

              <span className="ggd-eyebrow">
                ADMINISTRATION OVERVIEW
              </span>

              <h1>Welcome to GEYSERGUARD</h1>

              <p>
                Monitor registered geysers, manage devices and
                maintain platform safety from one intelligent workspace.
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

          {/* FIRESTORE ERROR */}

          {error && (
            <div
              style={{
                padding: "14px 18px",
                marginBottom: "20px",
                borderRadius: "10px",
                background: "#fff0ed",
                color: "#a33b2e",
              }}
            >
              Dashboard loading failed: {error}
            </div>
          )}

          {/* METRICS */}

          <section className="ggd-metrics">

            <MetricCard
              icon={Building2}
              label="Registered Companies"
              value={loading ? "..." : registeredCompanies}
              note="Based on registered geysers"
              tone="teal"
            />

            <MetricCard
              icon={Users}
              label="Total Users"
              value={loading ? "..." : totalUsers}
              note="All registered user records"
              tone="blue"
            />

            <MetricCard
              icon={Droplets}
              label="Connected Devices"
              value={loading ? "..." : totalDevices}
              note="Registered geysers"
              tone="aqua"
            />

            <MetricCard
              icon={ShieldCheck}
              label="Offline Devices"
              value={loading ? "..." : offlineDevices}
              note="Devices currently offline"
              tone="green"
            />

          </section>

          {/* OVERVIEW GRID */}

          <section className="ggd-overview-grid">

            {/* NETWORK HEALTH */}

            <article className="ggd-panel ggd-network-panel">

              <div className="ggd-panel-heading">

                <div className="ggd-panel-title">
                  <Wifi size={23} />
                  <h2>Network Health</h2>
                </div>

                <span className="ggd-live">
                  Live database counts
                </span>

              </div>

              <div className="ggd-network-content">

                <div className="ggd-network-ring">
                  <strong>
                    {loading ? "..." : `${connectedPercentage}%`}
                  </strong>
                  <span>Connected</span>
                </div>

                <div className="ggd-network-stats">

                  <div>
                    <span className="dot connected" />

                    <div>
                      <span>Connected Devices</span>
                      <strong>{loading ? "..." : onlineDevices}</strong>
                    </div>
                  </div>

                  <div>
                    <span className="dot disconnected" />

                    <div>
                      <span>Disconnected Devices</span>
                      <strong>{loading ? "..." : offlineDevices}</strong>
                    </div>
                  </div>

                  {unknownDevices > 0 && (
                    <div>
                      <span className="dot disconnected" />

                      <div>
                        <span>Unknown Status</span>
                        <strong>{unknownDevices}</strong>
                      </div>
                    </div>
                  )}

                </div>

              </div>

              <p className="ggd-panel-footnote">
                <WifiOff size={14} />
                Based on the status saved in registered geyser records.
              </p>

            </article>

            {/* SAFETY INTELLIGENCE */}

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
                  <strong>Safety Alerts</strong>
                  <span>Open the alert management page</span>
                </div>

                <b>→</b>
              </div>

              <div className="ggd-alert-box warning">
                <ShieldCheck size={22} />

                <div>
                  <strong>Device Status</strong>
                  <span>
                    {loading
                      ? "Loading..."
                      : `${offlineDevices} offline devices`}
                  </span>
                </div>

                <b>{loading ? "..." : offlineDevices}</b>
              </div>

              <div className="ggd-unresolved">
                <span>Total Registered Devices</span>
                <strong>{loading ? "..." : totalDevices}</strong>
              </div>

            </article>

            {/* RECENT ACTIVITY */}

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

                <div className="ggd-activity-item">

                  <div className="ggd-activity-marker success" />

                  <div className="ggd-activity-copy">
                    <strong>Dashboard connected</strong>
                    <span>Firestore device records loaded</span>
                  </div>

                  <time>Current</time>

                </div>

                <div className="ggd-activity-item">

                  <div className="ggd-activity-marker info" />

                  <div className="ggd-activity-copy">
                    <strong>Registered users</strong>
                    <span>
                      {loading
                        ? "Loading..."
                        : `${totalUsers} user accounts found`}
                    </span>
                  </div>

                </div>

                <div className="ggd-activity-item">

                  <div className="ggd-activity-marker warning" />

                  <div className="ggd-activity-copy">
                    <strong>Device availability</strong>
                    <span>
                      {loading
                        ? "Loading..."
                        : `${onlineDevices} online, ${offlineDevices} offline`}
                    </span>
                  </div>

                </div>

              </div>

            </article>

          </section>

          {/* DEVICE REGISTRY */}

          <section className="ggd-bottom-grid">

            <article className="ggd-panel ggd-device-panel">

              <div className="ggd-panel-heading">

                <div className="ggd-panel-title">
                  <Cpu size={23} />

                  <div>
                    <h2>Geyser Device Registry</h2>
                    <span>Registered devices from all users</span>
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

                    {loading ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center" }}>
                          Loading registered devices...
                        </td>
                      </tr>
                    ) : devices.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center" }}>
                          No registered geysers found.
                        </td>
                      </tr>
                    ) : (
                      recentDevices.map((device) => (
                        <tr key={`${device.ownerUid}-${device.id}`}>

                          <td>
                            <strong>
                              {device.serialNumber || device.id}
                            </strong>
                          </td>

                          <td>{device.company}</td>

                          <td>{device.location}</td>

                          <td>
                            {device.temperature !== null &&
                            device.temperature !== undefined
                              ? `${device.temperature}°C`
                              : "—"}
                          </td>

                          <td>
                            {device.pressure !== null &&
                            device.pressure !== undefined
                              ? `${device.pressure} bar`
                              : "—"}
                          </td>

                          <td>
                            <StatusPill status={device.status} />
                          </td>

                          <td>{device.lastSeen}</td>

                        </tr>
                      ))
                    )}

                  </tbody>

                </table>

              </div>

              <p className="ggd-demo-warning">
                Device details are loaded from Firestore. Live sensor
                measurements require actual sensor integration.
              </p>

            </article>

            {/* QUICK ACCESS */}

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

          {/* FOOTER */}

          <footer className="ggd-footer">

            <span>
              GEYSERGUARD · Intelligent Monitoring. Proactive Protection.
            </span>

            <span>
              Administration Workspace
            </span>

          </footer>

        </div>
      </main>
    </div>
  );
}
