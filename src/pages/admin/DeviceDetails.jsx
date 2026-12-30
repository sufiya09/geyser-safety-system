
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Activity,
  Thermometer,
  Wifi,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import "./DevicePages.css";

const demoDevices = [
  {
    id: "GG-D001",
    name: "Geyser Unit 01",
    location: "Hyderabad",
    company: "AquaTech",
    temperature: 65,
    status: "Online",
    health: "Good",
    lastSeen: "Just now",
    installation: "12 August 2026",
    maintenance: "Not required",
  },
  {
    id: "GG-D002",
    name: "Geyser Unit 02",
    location: "Secunderabad",
    company: "HeatPro",
    temperature: 72,
    status: "Online",
    health: "Warning",
    lastSeen: "2 minutes ago",
    installation: "20 July 2026",
    maintenance: "Inspection recommended",
  },
  {
    id: "GG-D003",
    name: "Geyser Unit 03",
    location: "Warangal",
    company: "AquaTech",
    temperature: 0,
    status: "Offline",
    health: "Unknown",
    lastSeen: "1 hour ago",
    installation: "5 June 2026",
    maintenance: "Connection check required",
  },
  {
    id: "GG-D004",
    name: "Geyser Unit 04",
    location: "Nizamabad",
    company: "SafeHeat",
    temperature: 58,
    status: "Online",
    health: "Good",
    lastSeen: "5 minutes ago",
    installation: "15 September 2026",
    maintenance: "Not required",
  },
];

export default function DeviceDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const device = demoDevices.find(
    (item) => item.id === id
  );

  if (!device) {
    return (
      <main className="gg-devices-page">
        <button
          className="gg-device-cancel-btn"
          onClick={() => navigate("/admin/devices")}
        >
          <ArrowLeft size={16} /> Back to Devices
        </button>

        <h2>Device not found</h2>
        <p>The requested device could not be found.</p>
      </main>
    );
  }

  return (
    <main className="gg-devices-page">
      <button
        className="gg-device-cancel-btn"
        onClick={() => navigate("/admin/devices")}
      >
        <ArrowLeft size={16} /> Back to Devices
      </button>

      <header className="gg-devices-header" style={{ marginTop: 25 }}>
        <div>
          <span className="gg-devices-eyebrow">
            GEYSERGUARD / DEVICE DETAILS
          </span>
          <h1>{device.name}</h1>
          <p>Device ID: {device.id}</p>
        </div>

        <span
          className={`gg-device-status ${
            device.status === "Online"
              ? "is-online"
              : "is-offline"
          }`}
        >
          {device.status}
        </span>
      </header>

      <section className="gg-device-stats">
        <article>
          <Thermometer />
          <div>
            <span>Temperature</span>
            <strong>{device.temperature}°C</strong>
          </div>
        </article>

        <article>
          <Activity />
          <div>
            <span>Device Health</span>
            <strong>{device.health}</strong>
          </div>
        </article>

        <article>
          <Wifi />
          <div>
            <span>Connection</span>
            <strong>{device.status}</strong>
          </div>
        </article>

        <article>
          <MapPin />
          <div>
            <span>Location</span>
            <strong>{device.location}</strong>
          </div>
        </article>
      </section>

      <section className="gg-device-panel">
        <div className="gg-device-toolbar">
          <div>
            <h2>Device Information</h2>
            <p>Registered device details and monitoring information.</p>
          </div>
        </div>

        <div className="gg-device-details gg-device-details-grid">
          <p><strong>Device ID:</strong> {device.id}</p>
          <p><strong>Device Name:</strong> {device.name}</p>
          <p><strong>Company:</strong> {device.company}</p>
          <p><strong>Location:</strong> {device.location}</p>
          <p><strong>Installation Date:</strong> {device.installation}</p>
          <p><strong>Last Connected:</strong> {device.lastSeen}</p>
        </div>
      </section>

      <section className="gg-device-panel gg-device-detail-section">
        <div className="gg-device-toolbar">
          <div>
            <h2>Maintenance Information</h2>
            <p>Current maintenance status for this device.</p>
          </div>
        </div>

        <div className="gg-device-maintenance-content">
          <div>
            <Wrench size={22} />
            <div>
              <strong>Maintenance Status</strong>
              <p>{device.maintenance}</p>
            </div>
          </div>

          <div>
            <ShieldCheck size={22} />
            <div>
              <strong>Safety Condition</strong>
              <p>{device.health}</p>
            </div>
          </div>

          <div>
            <CalendarDays size={22} />
            <div>
              <strong>Last Device Update</strong>
              <p>{device.lastSeen}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
