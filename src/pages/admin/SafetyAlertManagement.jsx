
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Activity,
} from "lucide-react";

import { safetyAlerts as initialAlerts } from "./safetyAlertData";
import "./SafetyAlertPages.css";

export default function SafetyAlertManagement() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState(initialAlerts);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);

  const emptyForm = {
    id: "",
    title: "",
    deviceId: "",
    deviceName: "",
    company: "",
    user: "",
    location: "",
    severity: "Medium",
    status: "Open",
    description: "",
    assignedTo: "",
  };

  const [form, setForm] = useState(emptyForm);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        alert.id,
        alert.title,
        alert.deviceId,
        alert.deviceName,
        alert.company,
        alert.user,
        alert.location,
      ].some((value) => String(value || "").toLowerCase().includes(term));

      const matchesSeverity =
        severityFilter === "All" || alert.severity === severityFilter;

      const matchesStatus =
        statusFilter === "All" || alert.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [alerts, search, severityFilter, statusFilter]);

  const openCount = alerts.filter((a) => a.status === "Open").length;
  const acknowledgedCount = alerts.filter(
    (a) => a.status === "Acknowledged"
  ).length;
  const resolvedCount = alerts.filter(
    (a) => a.status === "Resolved"
  ).length;
  const criticalCount = alerts.filter(
    (a) => a.severity === "Critical" && a.status !== "Resolved"
  ).length;

  const openAddModal = () => {
    setEditingAlert(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (alert) => {
    setEditingAlert(alert);
    setForm({ ...alert });
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.deviceId.trim()) {
      window.alert("Please enter an alert title and device ID.");
      return;
    }

    if (editingAlert) {
      setAlerts((previous) =>
        previous.map((item) =>
          item.id === editingAlert.id
            ? { ...item, ...form, id: editingAlert.id, updatedAt: new Date().toLocaleString() }
            : item
        )
      );
    } else {
      const newAlert = {
        ...form,
        id: `ALT-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString(),
        temperature: null,
        pressure: null,
      };

      setAlerts((previous) => [newAlert, ...previous]);
    }

    setShowModal(false);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this alert?")) {
      setAlerts((previous) => previous.filter((item) => item.id !== id));
    }
  };

  const updateStatus = (id, status) => {
    setAlerts((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: new Date().toLocaleString() }
          : item
      )
    );
  };

  return (
    <main className="sa-page">
      <header className="sa-header">
        <div>
          <span className="sa-eyebrow">GEYSERGUARD / MONITORING</span>
          <h1>Safety Alerts</h1>
          <p>Monitor, review and manage geyser safety notifications.</p>
        </div>

        <button className="sa-primary-btn" onClick={openAddModal}>
          <Plus size={18} /> Create Alert
        </button>
      </header>

      <section className="sa-summary">
        <article className="sa-stat sa-stat-critical">
          <span className="sa-stat-icon"><AlertTriangle /></span>
          <div>
            <small>Unresolved Critical</small>
            <strong>{criticalCount}</strong>
          </div>
        </article>

        <article className="sa-stat">
          <span className="sa-stat-icon"><ShieldAlert /></span>
          <div>
            <small>Open Alerts</small>
            <strong>{openCount}</strong>
          </div>
        </article>

        <article className="sa-stat">
          <span className="sa-stat-icon"><Clock /></span>
          <div>
            <small>Acknowledged</small>
            <strong>{acknowledgedCount}</strong>
          </div>
        </article>

        <article className="sa-stat">
          <span className="sa-stat-icon"><CheckCircle2 /></span>
          <div>
            <small>Resolved</small>
            <strong>{resolvedCount}</strong>
          </div>
        </article>
      </section>

      <section className="sa-toolbar">
        <div className="sa-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search alert, device, company or user..."
          />
        </div>

        <select
          value={severityFilter}
          onChange={(event) => setSeverityFilter(event.target.value)}
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Resolved">Resolved</option>
        </select>
      </section>

      <section className="sa-table-section">
        <div className="sa-table-heading">
          <div>
            <h2>Alert Register</h2>
            <p>{filteredAlerts.length} alerts found</p>
          </div>
          <Activity size={22} />
        </div>

        <div className="sa-table-wrap">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Alert</th>
                <th>Device / User</th>
                <th>Severity</th>
                <th>Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <strong>{alert.title}</strong>
                    <small>{alert.id}</small>
                  </td>

                  <td>
                    <strong>{alert.deviceId}</strong>
                    <small>{alert.user || "Not specified"}</small>
                  </td>

                  <td>
                    <span className={`sa-pill sa-${alert.severity.toLowerCase()}`}>
                      {alert.severity}
                    </span>
                  </td>

                  <td>{alert.createdAt}</td>

                  <td>
                    <select
                      className={`sa-status-select sa-status-${alert.status.toLowerCase()}`}
                      value={alert.status}
                      onChange={(event) =>
                        updateStatus(alert.id, event.target.value)
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="Acknowledged">Acknowledged</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>

                  <td>
                    <div className="sa-actions">
                      <button
                        title="View details"
                        onClick={() => navigate(`/admin/alerts/${alert.id}`)}
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        title="Edit alert"
                        onClick={() => openEditModal(alert)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        title="Delete alert"
                        className="sa-delete"
                        onClick={() => handleDelete(alert.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAlerts.length === 0 && (
                <tr>
                  <td colSpan="6" className="sa-empty">
                    No alerts match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <div className="sa-modal-backdrop">
          <form className="sa-modal" onSubmit={handleSave}>
            <div className="sa-modal-heading">
              <div>
                <span className="sa-eyebrow">ALERT MANAGEMENT</span>
                <h2>{editingAlert ? "Edit Alert" : "Create Safety Alert"}</h2>
              </div>
              <button
                type="button"
                className="sa-close"
                onClick={() => setShowModal(false)}
              >
                <X />
              </button>
            </div>

            <label>
              Alert title *
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter alert title"
              />
            </label>

            <label>
              Device ID *
              <input
                name="deviceId"
                value={form.deviceId}
                onChange={handleChange}
                required
                placeholder="Example: GYS-1001"
              />
            </label>

            <label>
              Device name
              <input
                name="deviceName"
                value={form.deviceName}
                onChange={handleChange}
                placeholder="Device name"
              />
            </label>

            <div className="sa-form-grid">
              <label>
                Company
                <input name="company" value={form.company} onChange={handleChange} />
              </label>
              <label>
                User
                <input name="user" value={form.user} onChange={handleChange} />
              </label>
              <label>
                Location
                <input name="location" value={form.location} onChange={handleChange} />
              </label>
              <label>
                Assigned to
                <input name="assignedTo" value={form.assignedTo} onChange={handleChange} />
              </label>
              <label>
                Severity
                <select name="severity" value={form.severity} onChange={handleChange}>
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </label>
              <label>
                Status
                <select name="status" value={form.status} onChange={handleChange}>
                  <option>Open</option>
                  <option>Acknowledged</option>
                  <option>Resolved</option>
                </select>
              </label>
            </div>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="3"
                placeholder="Describe the alert..."
              />
            </label>

            <div className="sa-modal-actions">
              <button
                type="button"
                className="sa-secondary-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="sa-primary-btn">
                {editingAlert ? "Save Changes" : "Create Alert"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
