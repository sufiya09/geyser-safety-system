
import React, { useEffect, useState } from "react";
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

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "../../firebase/firebase";
import "./SafetyAlertPages.css";

export default function SafetyAlertDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        if (active) {
          setError("Please log in to view alert details.");
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Get all registered users
        const usersSnapshot = await getDocs(
          collection(db, "users")
        );

        let foundAlert = null;

        // Search each user's alerts collection
        for (const userDoc of usersSnapshot.docs) {
          const alertsRef = collection(
            db,
            "users",
            userDoc.id,
            "alerts"
          );

          const alertsSnapshot = await getDocs(alertsRef);

          const matchingDoc = alertsSnapshot.docs.find(
            (docSnapshot) => docSnapshot.id === id
          );

          if (matchingDoc) {
            const data = matchingDoc.data();

            foundAlert = {
              id: matchingDoc.id,
              ownerUid: userDoc.id,

              title:
                data.title ||
                data.message ||
                data.description ||
                "Safety Alert",

              severity:
                data.severity ||
                data.level ||
                data.priority ||
                "Medium",

              status: data.status || "Active",

              temperature:
                data.temperature ??
                data.valueTemperature ??
                null,

              pressure:
                data.pressure ??
                null,

              deviceId:
                data.deviceId ||
                data.geyserId ||
                "Not specified",

              deviceName:
                data.deviceName ||
                data.device ||
                data.geyserName ||
                "Not specified",

              company:
                data.company ||
                data.brand ||
                "Not specified",

              location:
                data.location ||
                "Not specified",

              user:
                data.userName ||
                data.ownerName ||
                userDoc.data().name ||
                userDoc.data().email ||
                "Not specified",

              assignedTo:
                data.assignedTo ||
                "Not assigned",

              createdAt: formatDate(
                data.createdAt || data.timestamp
              ),

              updatedAt: formatDate(
                data.updatedAt
              ),

              description:
                data.description ||
                data.message ||
                "No description provided.",
            };

            break;
          }
        }

        if (active) {
          if (foundAlert) {
            setAlert(foundAlert);
          } else {
            setError("The requested alert could not be found.");
          }
        }
      } catch (err) {
        console.error("Error loading alert details:", err);

        if (active) {
          setError(
            "Unable to load alert details. Check your Firestore permissions."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [id]);

  function formatDate(value) {
    if (!value) return "Not available";

    try {
      const date =
        typeof value.toDate === "function"
          ? value.toDate()
          : new Date(value);

      if (Number.isNaN(date.getTime())) {
        return "Not available";
      }

      return date.toLocaleString();
    } catch {
      return "Not available";
    }
  }

  if (loading) {
    return (
      <main className="sa-page">
        <p>Loading alert details...</p>
      </main>
    );
  }

  if (error || !alert) {
    return (
      <main className="sa-page">
        <button
          className="sa-secondary-btn"
          onClick={() => navigate("/admin/alerts")}
        >
          <ArrowLeft size={16} /> Back to Alerts
        </button>

        <h2>Alert not found</h2>
        <p>{error || "The requested safety alert could not be found."}</p>
      </main>
    );
  }

  const severityClass = String(alert.severity)
    .toLowerCase()
    .replace(/\s+/g, "-");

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

        <span className={`sa-pill sa-${severityClass}`}>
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
            <strong>{alert.deviceName}</strong>
          </div>

          <div>
            <small>Company</small>
            <strong>{alert.company}</strong>
          </div>

          <div>
            <small>Location</small>
            <strong>
              <MapPin size={14} /> {alert.location}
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
            <strong>{alert.user}</strong>
          </div>

          <div>
            <small>Assigned Team / Person</small>
            <strong>{alert.assignedTo}</strong>
          </div>

          <div>
            <small>Created At</small>
            <strong>
              <CalendarDays size={14} /> {alert.createdAt}
            </strong>
          </div>

          <div>
            <small>Last Updated</small>
            <strong>{alert.updatedAt}</strong>
          </div>
        </div>
      </section>

      <section className="sa-detail-card">
        <div className="sa-detail-card-heading">
          <Building2 />
          <h2>Alert Description</h2>
        </div>

        <p className="sa-detail-description">
          {alert.description}
        </p>
      </section>
    </main>
  );
}
