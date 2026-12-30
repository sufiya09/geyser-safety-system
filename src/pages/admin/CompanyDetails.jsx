
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Mail,
  Phone,
  Users,
  Cpu,
  Wifi,
  ShieldAlert,
  CalendarDays,
  Activity,
} from "lucide-react";
import { getCompanyById } from "./companyData";
import "./CompanyPages.css";

export default function CompanyDetails() {
  const { companyId } = useParams();
  const navigate = useNavigate();

  const company = getCompanyById(companyId);

  if (!company) {
    return (
      <div className="company-page">
        <button
          className="company-back-button"
          onClick={() => navigate("/admin/companies")}
        >
          <ArrowLeft size={17} /> Back to Companies
        </button>
        <div className="company-empty">
          Company not found. Please select a company from the directory.
        </div>
      </div>
    );
  }

  const statistics = [
    {
      label: "Registered Users",
      value: company.users,
      icon: Users,
    },
    {
      label: "Registered Devices",
      value: company.devices,
      icon: Cpu,
    },
    {
      label: "Online Devices",
      value: company.onlineDevices,
      icon: Wifi,
    },
    {
      label: "Open Alerts",
      value: company.alerts,
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="company-page">
      <button
        className="company-back-button"
        onClick={() => navigate("/admin/companies")}
      >
        <ArrowLeft size={17} /> Back to Companies
      </button>

      <section className="company-profile-banner">
        <div className="company-profile-icon">
          <Building2 size={36} />
        </div>

        <div className="company-profile-main">
          <span className="company-eyebrow">COMPANY PROFILE / {company.code}</span>
          <h1>{company.name}</h1>
          <p>{company.category}</p>
          <div className="company-profile-location">
            <MapPin size={15} />
            {company.city}, {company.state}
          </div>
        </div>

        <span className={`company-status ${company.status.toLowerCase()}`}>
          {company.status}
        </span>
      </section>

      <section className="company-detail-stats">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <article className="company-detail-stat" key={item.label}>
              <div className="company-stat-icon">
                <Icon size={21} />
              </div>
              <div>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <div className="company-detail-layout">
        <section className="company-detail-panel">
          <div className="company-section-heading">
            <div>
              <span className="company-eyebrow">ORGANISATION</span>
              <h2>Company Information</h2>
            </div>
            <Building2 size={22} />
          </div>

          <p className="company-description">{company.description}</p>

          <div className="company-information-grid">
            <div>
              <span>Company ID</span>
              <strong>{company.code}</strong>
            </div>
            <div>
              <span>Company Type</span>
              <strong>{company.category}</strong>
            </div>
            <div>
              <span>Contact Person</span>
              <strong>{company.contactPerson}</strong>
            </div>
            <div>
              <span>Registered On</span>
              <strong>{company.registeredOn}</strong>
            </div>
            <div>
              <span>Account Status</span>
              <strong>{company.status}</strong>
            </div>
            <div>
              <span>Registered Address</span>
              <strong>{company.address}</strong>
            </div>
          </div>
        </section>

        <section className="company-detail-panel">
          <div className="company-section-heading">
            <div>
              <span className="company-eyebrow">CONTACT</span>
              <h2>Contact Information</h2>
            </div>
            <Activity size={22} />
          </div>

          <div className="company-contact-row">
            <Mail size={19} />
            <div>
              <span>Email Address</span>
              <strong>{company.email}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <Phone size={19} />
            <div>
              <span>Phone Number</span>
              <strong>{company.phone}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <MapPin size={19} />
            <div>
              <span>Location</span>
              <strong>{company.address}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <CalendarDays size={19} />
            <div>
              <span>Registration Date</span>
              <strong>{company.registeredOn}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="company-detail-panel company-device-overview">
        <div className="company-section-heading">
          <div>
            <span className="company-eyebrow">MONITORING OVERVIEW</span>
            <h2>Device Connectivity</h2>
          </div>
          <button
            className="company-primary-button"
            onClick={() => navigate("/admin/devices")}
          >
            Open Device Management
          </button>
        </div>

        <div className="company-connectivity">
          <div>
            <span>Online</span>
            <strong>{company.onlineDevices}</strong>
          </div>
          <div>
            <span>Offline</span>
            <strong>{company.devices - company.onlineDevices}</strong>
          </div>
          <div>
            <span>Total Devices</span>
            <strong>{company.devices}</strong>
          </div>
        </div>

        <div className="company-connectivity-bar">
          <span
            style={{
              width: `${
                company.devices
                  ? (company.onlineDevices / company.devices) * 100
                  : 0
              }%`,
            }}
          />
        </div>

        <p className="company-data-note">
          These are demonstration records. Device readings and connectivity
          will become live after backend and sensor integration.
        </p>
      </section>
    </div>
  );
}
