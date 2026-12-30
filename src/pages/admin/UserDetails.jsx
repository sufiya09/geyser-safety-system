
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Building2,
  CalendarDays,
  Cpu,
  ShieldAlert,
  Droplets,
} from "lucide-react";

import { getUserById } from "./userData";
import "./UserPages.css";

export default function UserDetails() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const user = getUserById(userId);

  if (!user) {
    return (
      <div className="gg-user-not-found">
        <UserRound size={40} />
        <h2>User Not Found</h2>
        <p>This user does not exist in the current demo records.</p>

        <button onClick={() => navigate("/admin/users")}>
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="gg-user-details-page">

      <button
        className="gg-user-back"
        onClick={() => navigate("/admin/users")}
      >
        <ArrowLeft size={18} />
        Back to User Management
      </button>

      <div className="gg-user-details-heading">
        <div>
          <span className="gg-users-eyebrow">
            ADMINISTRATION / USERS / PROFILE
          </span>

          <h1>User Details</h1>
          <p>Account information and geyser monitoring overview.</p>
        </div>

        <span
          className={`gg-user-status ${user.status.toLowerCase()}`}
        >
          {user.status}
        </span>
      </div>

      {/* USER PROFILE */}

      <section className="gg-user-profile-card">

        <div className="gg-user-profile-main">

          <div className="gg-user-profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <span>REGISTERED USER</span>
            <h2>{user.name}</h2>
            <p>{user.id}</p>
            <span className="gg-user-role">{user.role}</span>
          </div>

        </div>

        <div className="gg-user-profile-company">
          <Building2 size={21} />
          <div>
            <span>Associated Company</span>
            <strong>{user.company}</strong>
          </div>
        </div>

      </section>

      {/* USER METRICS */}

      <div className="gg-user-detail-stats">

        <div>
          <Droplets size={21} />
          <span>Registered Geysers</span>
          <strong>{user.geysers}</strong>
        </div>

        <div>
          <Cpu size={21} />
          <span>Connected Devices</span>
          <strong>{user.devices.length}</strong>
        </div>

        <div>
          <ShieldAlert size={21} />
          <span>Recorded Alerts</span>
          <strong>{user.alerts}</strong>
        </div>

      </div>

      {/* PERSONAL INFORMATION */}

      <section className="gg-user-information-section">

        <div className="gg-user-section-heading">
          <h2>Personal Information</h2>
          <p>Registered account contact details</p>
        </div>

        <div className="gg-user-information-grid">

          <div>
            <Mail size={19} />
            <div>
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div>
            <Phone size={19} />
            <div>
              <span>Phone Number</span>
              <strong>{user.phone}</strong>
            </div>
          </div>

          <div>
            <MapPin size={19} />
            <div>
              <span>Location</span>
              <strong>{user.location}</strong>
            </div>
          </div>

          <div>
            <CalendarDays size={19} />
            <div>
              <span>Registration Date</span>
              <strong>{user.joined}</strong>
            </div>
          </div>

        </div>
      </section>

      {/* REGISTERED DEVICES */}

      <section className="gg-user-information-section">

        <div className="gg-user-section-heading">
          <h2>Registered Geyser Devices</h2>
          <p>Devices associated with this user account</p>
        </div>

        {user.devices.length > 0 ? (
          <div className="gg-user-device-list">

            {user.devices.map((device) => (
              <div className="gg-user-device" key={device}>
                <div className="gg-user-device-icon">
                  <Cpu size={20} />
                </div>

                <div>
                  <strong>{device}</strong>
                  <span>Registered device</span>
                </div>

                <span className="gg-user-device-tag">
                  Linked
                </span>
              </div>
            ))}

          </div>
        ) : (
          <p className="gg-users-empty">
            No devices are registered for this user.
          </p>
        )}

      </section>

    </div>
  );
}
