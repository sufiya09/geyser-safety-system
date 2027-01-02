
import React, { useEffect, useMemo, useState } from "react";

import {
  Download,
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
} from "recharts";

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

import "./ReportsAnalytics.css";

const COLORS = ["#a74738", "#c49a52", "#527c70", "#a9b9a9"];

const getDate = (value) => {
  if (!value) return null;

  if (value?.toDate) return value.toDate();

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getRecordDate = (record) => {
  return (
    getDate(record.date) ||
    getDate(record.createdAt) ||
    getDate(record.timestamp) ||
    getDate(record.time) ||
    getDate(record.updatedAt)
  );
};

const getSeverity = (record) => {
  const value = String(
    record.severity ||
    record.level ||
    record.priority ||
    record.type ||
    ""
  ).toLowerCase();

  if (value.includes("critical")) return "Critical";
  if (value.includes("high")) return "High";
  if (value.includes("medium")) return "Medium";
  if (value.includes("low")) return "Low";

  return "Medium";
};

const getStatus = (record) => {
  return String(record.status || record.state || "").toLowerCase();
};

const getMonthKey = (date) => {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getMonthLabel = (date) => {
  return date.toLocaleString("en-US", { month: "short" });
};

const isWithinPeriod = (date, period) => {
  if (!date) return false;

  if (period === "All Time") return true;

  const months = {
    "1 Month": 1,
    "3 Months": 3,
    "6 Months": 6,
    "12 Months": 12,
  };

  const startDate = new Date();
  startDate.setMonth(
    startDate.getMonth() - (months[period] || 6)
  );

  return date >= startDate;
};

const ReportsAnalytics = () => {
  const [period, setPeriod] = useState("6 Months");
  const [category, setCategory] = useState("All");

  const [totalUsers, setTotalUsers] = useState(0);
  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [dailyUpdates, setDailyUpdates] = useState([]);

  const [alertsAvailable, setAlertsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load actual Firebase data.
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        if (!currentUser) {
          if (active) {
            setLoading(false);
            setError("Please log in as admin to view reports.");
          }
          return;
        }

        try {
          setLoading(true);
          setError("");

          // ROOT USERS COLLECTION
          const usersSnapshot = await getDocs(
            collection(db, "users")
          );

          // Debugging information for user count.
          console.log(
            "Logged-in admin UID:",
            currentUser.uid
          );

          console.log(
            "Firestore users collection size:",
            usersSnapshot.size
          );

          console.log(
            "Firestore user documents:",
            usersSnapshot.docs.map((userDoc) => ({
              id: userDoc.id,
              role: userDoc.data().role,
              name: userDoc.data().name,
            }))
          );

          // Count all non-admin profile documents.
          const registeredUsers = usersSnapshot.docs.filter(
            (userDoc) => {
              const userData = userDoc.data();

              return (
                String(userData.role || "")
                  .trim()
                  .toLowerCase() !== "admin"
              );
            }
          );

          console.log(
            "Registered users count:",
            registeredUsers.length
          );

          // Update user count.
          if (active) {
            setTotalUsers(registeredUsers.length);
          }

          // GET ALL GEYSERS AND ALERTS.
          const allDevices = [];
          const allAlerts = [];

          let canReadAllAlerts = true;

          for (const userDoc of usersSnapshot.docs) {
            const userId = userDoc.id;

            // Get geysers.
            try {
              const geysersSnapshot = await getDocs(
                collection(db, "users", userId, "geysers")
              );

              geysersSnapshot.docs.forEach((geyserDoc) => {
                allDevices.push({
                  id: geyserDoc.id,
                  ownerUid: userId,
                  ...geyserDoc.data(),
                });
              });
            } catch (deviceError) {
              console.error(
                "Geyser loading error:",
                deviceError
              );
            }

            // Get alerts.
            try {
              const alertsSnapshot = await getDocs(
                collection(db, "users", userId, "alerts")
              );

              alertsSnapshot.docs.forEach((alertDoc) => {
                allAlerts.push({
                  id: alertDoc.id,
                  ownerUid: userId,
                  ...alertDoc.data(),
                });
              });
            } catch (alertError) {
              canReadAllAlerts = false;

              console.warn(
                "Alert loading error:",
                alertError
              );
            }
          }

          // ROOT DAILY UPDATES COLLECTION.
          let allUpdates = [];

          try {
            const updatesSnapshot = await getDocs(
              collection(db, "dailyUpdates")
            );

            allUpdates = updatesSnapshot.docs.map(
              (updateDoc) => ({
                id: updateDoc.id,
                ...updateDoc.data(),
              })
            );
          } catch (updateError) {
            console.error(
              "Daily updates loading error:",
              updateError
            );
          }

          if (!active) return;

          setDevices(allDevices);
          setAlerts(allAlerts);
          setDailyUpdates(allUpdates);
          setAlertsAvailable(canReadAllAlerts);

        } catch (loadError) {
          console.error("Reports loading error:", loadError);

          if (active) {
            setError(
              "Unable to load report data. Check Firebase permissions."
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Filter data by selected period.
  const periodAlerts = useMemo(
    () =>
      alerts.filter((alert) =>
        isWithinPeriod(getRecordDate(alert), period)
      ),
    [alerts, period]
  );

  const periodUpdates = useMemo(
    () =>
      dailyUpdates.filter((update) =>
        isWithinPeriod(getRecordDate(update), period)
      ),
    [dailyUpdates, period]
  );

  // Completed maintenance tasks.
  const completedTasks = useMemo(
    () =>
      periodUpdates.filter((update) => {
        const status = getStatus(update);

        return (
          status.includes("complete") ||
          status.includes("resolved") ||
          status.includes("done")
        );
      }).length,
    [periodUpdates]
  );

  const totalDevices = devices.length;
  const totalAlerts = alerts.length;

  // Monthly operational chart.
  const monthlyData = useMemo(() => {
    const numberOfMonths =
      period === "All Time"
        ? 6
        : Number(period.split(" ")[0]) || 6;

    const months = [];

    for (let i = numberOfMonths - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      months.push({
        key: getMonthKey(date),
        month: getMonthLabel(date),
        alerts: 0,
        maintenance: 0,
      });
    }

    const monthMap = new Map(
      months.map((month) => [month.key, month])
    );

    periodAlerts.forEach((alert) => {
      const date = getRecordDate(alert);
      if (!date) return;

      const month = monthMap.get(getMonthKey(date));

      if (month) month.alerts++;
    });

    periodUpdates.forEach((update) => {
      const date = getRecordDate(update);
      if (!date) return;

      const month = monthMap.get(getMonthKey(date));

      if (month) month.maintenance++;
    });

    return months;
  }, [periodAlerts, periodUpdates, period]);

  // Alert severity chart.
  const alertData = useMemo(() => {
    const counts = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };

    periodAlerts.forEach((alert) => {
      counts[getSeverity(alert)]++;
    });

    return Object.entries(counts).map(
      ([name, value]) => ({ name, value })
    );
  }, [periodAlerts]);

  // Report category rows.
  const reportRows = useMemo(() => {
    const today = new Date().toLocaleDateString("en-GB");

    return [
      {
        id: "RPT-001",
        name: "Device Performance",
        category: "Devices",
        date: today,
        status: "Completed",
      },
      {
        id: "RPT-002",
        name: "Safety Alert Summary",
        category: "Safety",
        date: today,
        status: alertsAvailable
          ? "Completed"
          : "Processing",
      },
      {
        id: "RPT-003",
        name: "Maintenance Activity",
        category: "Maintenance",
        date: today,
        status: "Completed",
      },
      {
        id: "RPT-004",
        name: "User Activity",
        category: "Users",
        date: today,
        status: "Completed",
      },
    ];
  }, [alertsAvailable]);

  const filteredReports = useMemo(() => {
    if (category === "All") return reportRows;

    return reportRows.filter(
      (report) => report.category === category
    );
  }, [reportRows, category]);

  // Export report table to CSV.
  const handleExport = () => {
    const headers = [
      "Report ID",
      "Report Name",
      "Category",
      "Date",
      "Status",
    ];

    const rows = filteredReports.map((report) => [
      report.id,
      report.name,
      report.category,
      report.date,
      report.status,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "GeyserGuard-Reports.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="ra-page">

      {/* Header */}
      <div className="ra-header">
        <div>
          <div className="ra-eyebrow">
            GEYSERGUARD ADMINISTRATION
          </div>

          <h1>Reports & Analytics</h1>

          <p>
            Monitor platform performance, device activity,
            safety alerts and maintenance records.
          </p>
        </div>

        <button
          className="ra-export-btn"
          onClick={handleExport}
          disabled={loading}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>

      {/* Period Filter */}
      <div className="ra-filter-bar">
        <CalendarDays size={18} />

        <span>Report Period</span>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="1 Month">Last Month</option>
          <option value="3 Months">Last 3 Months</option>
          <option value="6 Months">Last 6 Months</option>
          <option value="12 Months">Last 12 Months</option>
          <option value="All Time">All Time</option>
        </select>
      </div>

      {error && (
        <div className="ra-empty">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="ra-stats">

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <div>
              <span>Total Devices</span>
              <h2>{loading ? "..." : totalDevices}</h2>
            </div>

            <Activity size={22} />
          </div>

          <p>Registered geyser devices</p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <div>
              <span>Total Users</span>
              <h2>{loading ? "..." : totalUsers}</h2>
            </div>

            <Users size={22} />
          </div>

          <p>Registered platform users</p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <div>
              <span>Safety Alerts</span>
              <h2>
                {loading
                  ? "..."
                  : alertsAvailable
                    ? totalAlerts
                    : "—"}
              </h2>
            </div>

            <AlertTriangle size={22} />
          </div>

          <p>
            {alertsAvailable
              ? "Recorded alert entries"
              : "Admin alert access required"}
          </p>
        </div>

        <div className="ra-stat-card">
          <div className="ra-stat-top">
            <div>
              <span>Completed Tasks</span>
              <h2>{loading ? "..." : completedTasks}</h2>
            </div>

            <CheckCircle size={22} />
          </div>

          <p>Completed maintenance updates</p>
        </div>

      </div>

      {/* Charts */}
      <div className="ra-charts">

        <div className="ra-chart-card">
          <div className="ra-card-heading">
            <div>
              <h3>Operational Activity</h3>
              <p>Alerts and maintenance activity over time</p>
            </div>

            <TrendingUp size={20} />
          </div>

          <div className="ra-chart">
            {loading ? (
              <div className="ra-empty">
                Loading chart data...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="alerts"
                    name="Alerts"
                    fill="#a74738"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="maintenance"
                    name="Maintenance"
                    fill="#527c70"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="ra-chart-card">
          <div className="ra-card-heading">
            <div>
              <h3>Alert Distribution</h3>
              <p>Safety alerts by severity</p>
            </div>

            <BarChart3 size={20} />
          </div>

          <div className="ra-pie-chart">
            {loading ? (
              <div className="ra-empty">
                Loading chart data...
              </div>
            ) : !alertsAvailable ? (
              <div className="ra-empty">
                Admin permission is required to view all alerts.
              </div>
            ) : totalAlerts === 0 ? (
              <div className="ra-empty">
                No safety alerts available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={alertData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {alertData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="ra-alert-legend">
            {alertData.map((item, index) => (
              <div
                className="ra-legend-item"
                key={item.name}
              >
                <span
                  className="ra-legend-dot"
                  style={{
                    backgroundColor:
                      COLORS[index % COLORS.length],
                  }}
                />

                <span>{item.name}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Reports Table */}
      <div className="ra-report-card">

        <div className="ra-report-heading">
          <div>
            <h3>Generated Reports</h3>
            <p>Available report categories and their status</p>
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
                  <td>{report.id}</td>
                  <td>{report.name}</td>
                  <td>{report.category}</td>
                  <td>{report.date}</td>

                  <td>
                    <span
                      className={`ra-status ${
                        report.status === "Completed"
                          ? "ra-completed"
                          : "ra-processing"
                      }`}
                    >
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
};

export default ReportsAnalytics;
