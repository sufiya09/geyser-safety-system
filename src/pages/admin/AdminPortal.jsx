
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

const navigationGroups = [
  {
    heading: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    heading: "MANAGEMENT",
    items: [
      {
        name: "Companies",
        path: "/admin/companies",
        icon: Building2,
      },
      {
        name: "Users",
        path: "/admin/users",
        icon: Users,
      },
      {
        name: "Devices",
        path: "/admin/devices",
        icon: Cpu,
      },
    ],
  },
  {
    heading: "OPERATIONS",
    items: [
      {
        name: "Safety Alerts",
        path: "/admin/alerts",
        icon: ShieldAlert,
      },
      {
        name: "Maintenance",
        path: "/admin/maintenance",
        icon: Wrench,
      },
      {
        name: "Daily Updates",
        path: "/admin/daily-updates",
        icon: Activity,
      },
    ],
  },
  {
    heading: "INTELLIGENCE",
    items: [
      {
        name: "Reports",
        path: "/admin/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    heading: "CONFIGURATION",
    items: [
      {
        name: "Settings",
        path: "/admin/system",
        icon: Settings,
      },
    ],
  },
];

function AdminLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="gg-admin-layout">

      {/* SIDEBAR */}
      <aside
        className={`gg-admin-sidebar ${
          menuOpen ? "gg-admin-sidebar-open" : ""
        }`}
      >
        {/* BRAND */}
        <div className="gg-admin-brand">
          <div className="gg-admin-brand-icon">
            <Droplets size={25} />
          </div>

          <div className="gg-admin-brand-text">
            <h2>GEYSERGUARD</h2>
            <span>ADMIN PORTAL</span>
          </div>

          <button
            className="gg-admin-close-menu"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="gg-admin-navigation">
          {navigationGroups.map((group) => (
            <div
              className="gg-admin-nav-group"
              key={group.heading}
            >
              <h4 className="gg-admin-nav-heading">
                {group.heading}
              </h4>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `gg-admin-nav-link ${
                        isActive ? "active" : ""
                      }`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* SIDEBAR PROFILE */}
        <div className="gg-admin-sidebar-bottom">
          <div className="gg-admin-profile">
            <div className="gg-admin-avatar">AD</div>

            <div className="gg-admin-profile-info">
              <strong>Platform Manager</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="gg-admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {menuOpen && (
        <div
          className="gg-admin-overlay"
          onClick={closeMenu}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="gg-admin-main">

        {/* TOPBAR */}
        <header className="gg-admin-topbar">
          <div className="gg-admin-topbar-left">

            <button
              className="gg-admin-menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
            >
              <Menu size={23} />
            </button>

            <div className="gg-admin-topbar-title">
              <span>GEYSERGUARD</span>
              <p>Admin Dashboard</p>
            </div>
          </div>

          <div className="gg-admin-topbar-right">
            <div className="gg-admin-system-status">
              <span className="gg-admin-status-dot" />
              System Operational
            </div>

            <button
              className="gg-admin-notification"
              onClick={() => navigate("/admin/alerts")}
              aria-label="View notifications"
            >
              <Bell size={20} />
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="gg-admin-page-content">
          <Outlet />
        </div>

      </main>
    </div>
  );
}

export default AdminLayout;
