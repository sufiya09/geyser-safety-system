
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Wrench,
  CalendarDays,
  MapPin,
  Building2,
  User,
  Cpu,
  Clock,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import {
  getMaintenanceById,
} from "./maintenanceData";

import "./MaintenancePages.css";

function MaintenanceDetails() {
  const navigate = useNavigate();
  const { maintenanceId } = useParams();

  const record = getMaintenanceById(maintenanceId);

  if (!record) {
    return (
      <div className="maintenance-page">
        <button
          className="maintenance-back-btn"
          onClick={() => navigate("/admin/maintenance")}
        >
          <ArrowLeft size={18} />
          Back to Maintenance
        </button>

        <div className="maintenance-empty">
          <AlertCircle size={35} />
          <h2>Maintenance Record Not Found</h2>
          <p>The requested maintenance record does not exist.</p>
        </div>
      </div>
    );
  }

  const status = record.status || "Pending";

  const progress = {
    Scheduled: 20,
    Pending: 10,
    "In Progress": 60,
    Completed: 100,
    Cancelled: 0,
  }[status] ?? 0;

  return (
    <div className="maintenance-page">

      {/* Header */}
      <div className="maintenance-header">
        <div>
          <span className="maintenance-eyebrow">
            MANAGEMENT CONSOLE / MAINTENANCE
          </span>

          <h1>Maintenance Details</h1>

          <p>
            View service information and maintenance progress.
          </p>
        </div>

        <button
          className="maintenance-back-btn"
          onClick={() => navigate("/admin/maintenance")}
        >
          <ArrowLeft size={18} />
          Back to Maintenance
        </button>
      </div>

      {/* Record heading */}
      <div className="maintenance-detail-hero">
        <div className="maintenance-detail-icon">
          <Wrench size={28} />
        </div>

        <div className="maintenance-detail-heading">
          <span>{record.id}</span>
          <h2>{record.title}</h2>
          <p>{record.description || "Maintenance service record"}</p>
        </div>

        <span
          className={`maintenance-status ${status
            .toLowerCase()
            .replaceAll(" ", "-")}`}
        >
          {status}
        </span>
      </div>

      {/* Progress */}
      <section className="maintenance-detail-card">
        <div className="maintenance-section-heading">
          <div>
            <h3>Maintenance Progress</h3>
            <p>Current service completion status</p>
          </div>

          <strong>{progress}%</strong>
        </div>

        <div className="maintenance-progress-track">
          <div
            className="maintenance-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="maintenance-progress-labels">
          <span>Scheduled</span>
          <span>In Progress</span>
          <span>Completed</span>
        </div>
      </section>

      {/* Details grid */}
      <div className="maintenance-detail-grid">

        <section className="maintenance-detail-card">
          <h3>
            <ClipboardList size={19} />
            Service Information
          </h3>

          <div className="maintenance-info-list">
            <Info
              label="Maintenance ID"
              value={record.id}
            />

            <Info
              label="Service Title"
              value={record.title}
            />

            <Info
              label="Maintenance Type"
              value={record.type}
            />

            <Info
              label="Priority"
              value={record.priority}
            />

            <Info
              label="Status"
              value={status}
            />
          </div>
        </section>

        <section className="maintenance-detail-card">
          <h3>
            <Cpu size={19} />
            Device Information
          </h3>

          <div className="maintenance-info-list">
            <Info
              label="Device ID"
              value={record.deviceId}
            />

            <Info
              label="Device Name"
              value={record.deviceName}
            />

            <Info
              label="Company"
              value={record.company}
            />

            <Info
              label="Location"
              value={record.location}
              icon={<MapPin size={15} />}
            />
          </div>
        </section>

        <section className="maintenance-detail-card">
          <h3>
            <User size={19} />
            Assigned Personnel
          </h3>

          <div className="maintenance-info-list">
            <Info
              label="Device Owner"
              value={record.user}
            />

            <Info
              label="Assigned Technician"
              value={record.technician}
            />
          </div>
        </section>

        <section className="maintenance-detail-card">
          <h3>
            <CalendarDays size={19} />
            Schedule Information
          </h3>

          <div className="maintenance-info-list">
            <Info
              label="Scheduled Date"
              value={record.scheduledDate}
            />

            <Info
              label="Completed Date"
              value={record.completedDate || "Not completed"}
            />
          </div>
        </section>

      </div>

      {/* Description */}
      <section className="maintenance-detail-card maintenance-description">
        <h3>
          <Wrench size={19} />
          Maintenance Description
        </h3>

        <p>
          {record.description ||
            "No additional maintenance description has been provided."}
        </p>
      </section>

    </div>
  );
}

function Info({ label, value, icon }) {
  return (
    <div className="maintenance-info-item">
      <span>
        {icon}
        {label}
      </span>

      <strong>{value || "Not provided"}</strong>
    </div>
  );
}

export default MaintenanceDetails;
