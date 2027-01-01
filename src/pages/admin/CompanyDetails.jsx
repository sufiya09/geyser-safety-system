
import React, { useEffect, useState } from "react";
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

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCompany = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCompanyById(companyId);

        if (isMounted) {
          setCompany(data);
        }
      } catch (err) {
        console.error("Company details error:", err);

        if (isMounted) {
          setError("Unable to load company details. Please check Firebase permissions.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (companyId) {
      loadCompany();
    } else {
      setLoading(false);
      setError("Company ID is missing.");
    }

    return () => {
      isMounted = false;
    };
  }, [companyId]);

  if (loading) {
    return (
      <div className="company-page">
        <p>Loading company details...</p>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="company-page">
        <button
          className="company-back-button"
          onClick={() => navigate("/admin/companies")}
        >
          <ArrowLeft size={17} /> Back to Companies
        </button>

        <div className="company-empty">
          {error || "Company not found. Please select a company from the directory."}
        </div>
      </div>
    );
  }

  const statistics = [
    { label: "Registered Users", value: company.users ?? 0, icon: Users },
    { label: "Registered Devices", value: company.devices ?? 0, icon: Cpu },
    { label: "Online Devices", value: company.onlineDevices ?? 0, icon: Wifi },
    { label: "Open Alerts", value: company.alerts ?? 0, icon: ShieldAlert },
  ];

  const onlineDevices = Number(company.onlineDevices ?? 0);
  const totalDevices = Number(company.devices ?? 0);
  const offlineDevices = Math.max(0, totalDevices - onlineDevices);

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
          <span className="company-eyebrow">
            COMPANY PROFILE / {company.code || company.id}
          </span>
          <h1>{company.name || "Unnamed Company"}</h1>
          <p>{company.category || "Not specified"}</p>
          <div className="company-profile-location">
            <MapPin size={15} />
            {company.city || ""}{company.city && company.state ? ", " : ""}
            {company.state || ""}
          </div>
        </div>

        <span className={`company-status ${(company.status || "Active").toLowerCase()}`}>
          {company.status || "Active"}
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

          <p className="company-description">
            {company.description || "No company description available."}
          </p>

          <div className="company-information-grid">
            <div>
              <span>Company ID</span>
              <strong>{company.code || company.id}</strong>
            </div>
            <div>
              <span>Company Type</span>
              <strong>{company.category || "Not specified"}</strong>
            </div>
            <div>
              <span>Contact Person</span>
              <strong>{company.contactPerson || "Not specified"}</strong>
            </div>
            <div>
              <span>Registered On</span>
              <strong>{company.registeredOn || "Not specified"}</strong>
            </div>
            <div>
              <span>Account Status</span>
              <strong>{company.status || "Active"}</strong>
            </div>
            <div>
              <span>Registered Address</span>
              <strong>{company.address || "Not specified"}</strong>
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
              <strong>{company.email || "Not specified"}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <Phone size={19} />
            <div>
              <span>Phone Number</span>
              <strong>{company.phone || "Not specified"}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <MapPin size={19} />
            <div>
              <span>Location</span>
              <strong>{company.address || "Not specified"}</strong>
            </div>
          </div>

          <div className="company-contact-row">
            <CalendarDays size={19} />
            <div>
              <span>Registration Date</span>
              <strong>{company.registeredOn || "Not specified"}</strong>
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
            <strong>{onlineDevices}</strong>
          </div>
          <div>
            <span>Offline</span>
            <strong>{offlineDevices}</strong>
          </div>
          <div>
            <span>Total Devices</span>
            <strong>{totalDevices}</strong>
          </div>
        </div>

        <div className="company-connectivity-bar">
          <span
            style={{
              width: `${
                totalDevices
                  ? (onlineDevices / totalDevices) * 100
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
