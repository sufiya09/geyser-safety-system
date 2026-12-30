
import React, { useState } from "react";
import {
  Outlet,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  Users,
  Cpu,
  ShieldAlert,
  Wrench,
  Activity,
  BarChart3,
  Settings,
  Bell,
  Menu,
  X,
  LogOut,
  Droplets,
} from "lucide-react";

import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

import "./AdminPortal.css";

const navigation = [
  { title: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Companies", path: "/admin/companies", icon: Building2 },
  { title: "Users", path: "/admin/users", icon: Users },
  { title: "Devices", path: "/admin/devices", icon: Cpu },
  { title: "Safety Alerts", path: "/admin/alerts", icon: ShieldAlert },
  { title: "Maintenance", path: "/admin/maintenance", icon: Wrench },
  { title: "Daily Updates", path: "/admin/daily-updates", icon: Activity },
  { title: "Reports", path: "/admin/reports", icon: BarChart3 },
  { title: "System Settings", path: "/admin/system", icon: Settings },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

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
    <div className="gg-admin-layout">

      {/* SIDEBAR */}
      <aside className={`gg-admin-sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="gg-admin-brand">
          <div className="gg-admin-brand-icon">
            <Droplets size={27} />
          </div>

          <div className="gg-admin-brand-text">
            <h2>GEYSERGUARD</h2>
            <span>HOME MONITORING</span>
          </div>

          <button
            className="gg-admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="gg-admin-sidebar-label">
          ADMINISTRATION
        </div>

        <nav className="gg-admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin/dashboard"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `gg-admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="gg-admin-sidebar-footer">
          <div className="gg-admin-admin-profile">
            <div className="gg-admin-avatar">A</div>

            <div className="gg-admin-profile-info">
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>
          </div>

          <button
            className="gg-admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="gg-admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN AREA */}
      <main className="gg-admin-main">

        {/* TOP HEADER */}
        <header className="gg-admin-topbar">

          <div className="gg-admin-topbar-left">

            <button
              className="gg-admin-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div className="gg-admin-heading">
              <h1>GEYSERGUARD</h1>
              <p>Admin Dashboard</p>
            </div>

          </div>

          <div className="gg-admin-topbar-right">

            <div className="gg-admin-system-status">
              <span className="gg-admin-status-dot" />
              <span>System Operational</span>
            </div>

            <button
              className="gg-admin-notification"
              onClick={() => navigate("/admin/alerts")}
              aria-label="View safety alerts"
              title="Notifications"
            >
              <Bell size={20} />
              <span className="gg-admin-notification-dot" />
            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <section className="gg-admin-page-content">
          <Outlet />
        </section>

      </main>
    </div>
  );
}

export default AdminLayout;
