
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertTriangle,
  MapPin,
  Thermometer,
  Gauge,
  User,
  Building2,
  CalendarDays,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

import { safetyAlerts } from "./safetyAlertData";
import "./SafetyAlertPages.css";

export default function SafetyAlertDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const alert = safetyAlerts.find((item) => item.id === id);

  if (!alert) {
    return (
      <main className="sa-page">
        <button
          className="sa-secondary-btn"
          onClick={() => navigate("/admin/alerts")}
        >
          <ArrowLeft size={16} /> Back to Alerts
        </button>

        <h2>Alert not found</h2>
        <p>The requested safety alert could not be found.</p>
      </main>
    );
  }

  return (
    <main className="sa-page">
      <button
        className="sa-secondary-btn"
        onClick={() => navigate("/admin/alerts")}
      >
        <ArrowLeft size={16} /> Back to Alerts
      </button>

      <header className="sa-header" style={{ marginTop: 25 }}>
        <div>
          <span className="sa-eyebrow">
            GEYSERGUARD / ALERT DETAILS
          </span>
          <h1>{alert.title}</h1>
          <p>Alert ID: {alert.id}</p>
        </div>

        <span className={`sa-pill sa-${alert.severity.toLowerCase()}`}>
          {alert.severity} Severity
        </span>
      </header>

      <section className="sa-detail-summary">
        <article>
          <AlertTriangle />
          <div>
            <small>Severity</small>
            <strong>{alert.severity}</strong>
          </div>
        </article>

        <article>
          <ShieldCheck />
          <div>
            <small>Current Status</small>
            <strong>{alert.status}</strong>
          </div>
        </article>

        <article>
          <Thermometer />
          <div>
            <small>Temperature</small>
            <strong>
              {alert.temperature != null
                ? `${alert.temperature}°C`
                : "Not available"}
            </strong>
          </div>
        </article>

        <article>
          <Gauge />
          <div>
            <small>Pressure</small>
            <strong>
              {alert.pressure != null
                ? `${alert.pressure} bar`
                : "Not available"}
            </strong>
          </div>
        </article>
      </section>

      <section className="sa-detail-card">
        <div className="sa-detail-card-heading">
          <ClipboardList />
          <h2>Alert Information</h2>
        </div>

        <div className="sa-detail-grid">
          <div>
            <small>Alert ID</small>
            <strong>{alert.id}</strong>
          </div>

          <div>
            <small>Alert Title</small>
            <strong>{alert.title}</strong>
          </div>

          <div>
            <small>Device ID</small>
            <strong>{alert.deviceId}</strong>
          </div>

          <div>
            <small>Device Name</small>
            <strong>{alert.deviceName || "Not specified"}</strong>
          </div>

          <div>
            <small>Company</small>
            <strong>{alert.company || "Not specified"}</strong>
          </div>

          <div>
            <small>Location</small>
            <strong>
              <MapPin size={14} /> {alert.location || "Not specified"}
            </strong>
          </div>
        </div>
      </section>

      <section className="sa-detail-card">
        <div className="sa-detail-card-heading">
          <User />
          <h2>Assignment Information</h2>
        </div>

        <div className="sa-detail-grid">
          <div>
            <small>Registered User</small>
            <strong>{alert.user || "Not specified"}</strong>
          </div>

          <div>
            <small>Assigned Team / Person</small>
            <strong>{alert.assignedTo || "Not assigned"}</strong>
          </div>

          <div>
            <small>Created At</small>
            <strong>
              <CalendarDays size={14} /> {alert.createdAt || "Not available"}
            </strong>
          </div>

          <div>
            <small>Last Updated</small>
            <strong>
              {alert.updatedAt || "Not available"}
            </strong>
          </div>
        </div>
      </section>

      <section className="sa-detail-card">
        <div className="sa-detail-card-heading">
          <Building2 />
          <h2>Alert Description</h2>
        </div>

        <p className="sa-detail-description">
          {alert.description || "No description provided."}
        </p>
      </section>
    </main>
  );
}
