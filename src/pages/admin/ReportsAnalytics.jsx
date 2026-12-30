
import React, { useMemo, useState } from "react";
import {
  Download,
  FileText,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  CalendarDays,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./ReportsAnalytics.css";

const monthlyData = [
  { month: "Jul", alerts: 12, maintenance: 8 },
  { month: "Aug", alerts: 18, maintenance: 11 },
  { month: "Sep", alerts: 14, maintenance: 9 },
  { month: "Oct", alerts: 22, maintenance: 15 },
  { month: "Nov", alerts: 17, maintenance: 12 },
  { month: "Dec", alerts: 25, maintenance: 18 },
];

const alertData = [
  { name: "Critical", value: 8 },
  { name: "High", value: 15 },
  { name: "Medium", value: 25 },
  { name: "Low", value: 12 },
];

const COLORS = ["#a74738", "#c49a52", "#527c70", "#a9b9a9"];

const reportRows = [
  {
    id: "RPT-001",
    name: "Device Performance Report",
    category: "Devices",
    date: "2026-12-29",
    status: "Completed",
  },
  {
    id: "RPT-002",
    name: "Safety Alert Summary",
    category: "Safety",
    date: "2026-12-28",
    status: "Completed",
  },
  {
    id: "RPT-003",
    name: "Maintenance Activity Report",
    category: "Maintenance",
    date: "2026-12-27",
    status: "Processing",
  },
  {
    id: "RPT-004",
    name: "User Activity Report",
    category: "Users",
    date: "2026-12-26",
    status: "Completed",
  },
];

export default function ReportsAnalytics() {
  const [period, setPeriod] = useState("6 Months");
  const [category, setCategory] = useState("All");

  const filteredReports = useMemo(
    () =>
      reportRows.filter(
        (report) => category === "All" || report.category === category
      ),
    [category]
  );

  const exportCSV = () => {
    const headers = ["Report ID", "Report Name", "Category", "Date", "Status"];
    const rows = filteredReports.map((report) => [
      report.id,
      report.name,
      report.category,
      report.date,
      report.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "geyserguard-reports.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ra-page">
      <div className="ra-header">
        <div>
          <span className="ra-eyebrow">SYSTEM OVERVIEW</span>
          <h1>Reports & Analytics</h1>
          <p>Monitor system performance, safety alerts and maintenance activity.</p>
        </div>

        <button className="ra-export-btn" onClick={exportCSV}>
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <div className="ra-filter-bar">
        <div>
          <CalendarDays size={17} />
          <span>Reporting Period</span>
        </div>
        <select value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option>6 Months</option>
          <option>3 Months</option>
          <option>12 Months</option>
        </select>
      </div>

      <div className="ra-stats">
        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <span>Total Devices</span>
            <Activity />
          </div>
          <h2>248</h2>
          <p><TrendingUp size={14} /> Registered devices</p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <span>Total Users</span>
            <Users />
          </div>
          <h2>186</h2>
          <p>Registered platform users</p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <span>Safety Alerts</span>
            <AlertTriangle />
          </div>
          <h2>60</h2>
          <p>Recorded alert entries</p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <span>Completed Tasks</span>
            <CheckCircle />
          </div>
          <h2>42</h2>
          <p>Maintenance records</p>
        </div>
      </div>

      <div className="ra-charts">
        <div className="ra-chart-card">
          <div className="ra-card-heading">
            <div>
              <h2>Operational Activity</h2>
              <p>Alerts and maintenance activity</p>
            </div>
            <BarChart3 />
          </div>

          <div className="ra-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="alerts"
                  name="Safety Alerts"
                  fill="#527c70"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="maintenance"
                  name="Maintenance"
                  fill="#c49a52"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-chart-card">
          <div className="ra-card-heading">
            <div>
              <h2>Alert Distribution</h2>
              <p>Alerts grouped by severity</p>
            </div>
            <AlertTriangle />
          </div>

          <div className="ra-pie-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={alertData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={58}
                  paddingAngle={3}
                >
                  {alertData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="ra-report-card">
        <div className="ra-report-heading">
          <div>
            <h2>Generated Reports</h2>
            <p>Overview of available system reports</p>
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Devices">Devices</option>
            <option value="Safety">Safety</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Users">Users</option>
          </select>
        </div>

        <div className="ra-table-scroll">
          <table className="ra-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Report Name</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td><strong>{report.id}</strong></td>
                  <td>
                    <FileText size={16} />
                    {report.name}
                  </td>
                  <td>{report.category}</td>
                  <td>{report.date}</td>
                  <td>
                    <span className={`ra-status ra-${report.status.toLowerCase()}`}>
                      {report.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="5" className="ra-empty">
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
