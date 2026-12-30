
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  Cpu,
  ShieldAlert,
  Wrench,
  Activity,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";

const adminSections = [
  {
    title: "Company Management",
    description: "Manage registered companies and organisation profiles.",
    count: "48 Companies",
    path: "/admin/companies",
    icon: Building2,
  },
  {
    title: "User Management",
    description: "Review accounts, registrations and user access.",
    count: "1,250 Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Device Management",
    description: "Review geyser devices and sensor connectivity.",
    count: "980 Devices",
    path: "/admin/devices",
    icon: Cpu,
  },
  {
    title: "Safety Alerts",
    description: "Review critical events and safety warnings.",
    count: "24 Open Alerts",
    path: "/admin/alerts",
    icon: ShieldAlert,
  },
  {
    title: "Maintenance",
    description: "Track inspection schedules and service requests.",
    count: "Service Records",
    path: "/admin/maintenance",
    icon: Wrench,
  },
  {
    title: "Daily Updates",
    description: "Follow recent activity across the platform.",
    count: "Activity Timeline",
    path: "/admin/daily-updates",
    icon: Activity,
  },
  {
    title: "Reports & Analytics",
    description: "Explore platform performance and device reports.",
    count: "Platform Insights",
    path: "/admin/reports",
    icon: BarChart3,
  },
];

function AdminQuickNavigation() {
  const navigate = useNavigate();

  return (
    <section className="gg-quick-navigation">
      <div className="gg-quick-heading">
        <div>
          <span className="gg-eyebrow">MANAGEMENT SHORTCUTS</span>
          <h2>Platform Management</h2>
          <p>Open a section to view and manage its detailed records.</p>
        </div>
      </div>

      <div className="gg-quick-grid">
        {adminSections.map((section, index) => {
          const Icon = section.icon;

          return (
            <button
              type="button"
              key={section.path}
              className={`gg-quick-card gg-quick-card-${index + 1}`}
              onClick={() => navigate(section.path)}
            >
              <div className="gg-quick-card-top">
                <div className="gg-quick-icon">
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={18} className="gg-quick-arrow" />
              </div>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

              <span className="gg-quick-count">{section.count}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default AdminQuickNavigation;
