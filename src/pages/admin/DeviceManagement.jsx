
import React, { useEffect, useMemo, useState } from "react";

import {
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  X,
  Thermometer,
  Wifi,
  WifiOff,
  Activity,
  MapPin,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getDevices,
  updateDevice,
  deleteDevice as deleteDeviceFromFirebase,
} from "./deviceData";

import "./DevicePages.css";

export default function DeviceManagement() {
  const [devices, setDevices] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deviceToDelete, setDeviceToDelete] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    location: "",
    company: "",
    temperature: "0",
    status: "Online",
  });

  // LOAD ALL USERS' REGISTERED GEYSERS
  const loadDevices = async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getDevices();
      setDevices(data);
    } catch (err) {
      console.error("Error loading devices:", err);
      setError(err.message || "Unable to load devices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
  }, []);

  // SEARCH AND FILTER
  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const searchText = [
        device.id,
        device.name,
        device.location,
        device.company,
        device.owner,
        device.serialNumber,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesFilter =
        filter === "All" || device.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [devices, search, filter]);

  // DASHBOARD STATISTICS
  const onlineCount = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineCount = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  );

  const averageTemperature = onlineDevices.length
    ? Math.round(
        onlineDevices.reduce(
          (sum, device) => sum + (Number(device.temperature) || 0),
          0
        ) / onlineDevices.length
      )
    : 0;

  // SUCCESS MESSAGE
  const showSuccess = (message) => {
    setSuccess(message);

    window.setTimeout(() => {
      setSuccess("");
    }, 3000);
  };

  // RESET EDIT FORM
  const resetForm = () => {
    setForm({
      name: "",
      location: "",
      company: "",
      temperature: "0",
      status: "Online",
    });

    setEditing(null);
    setError("");
  };

  // OPEN EDIT FORM
  const startEdit = (device) => {
    setEditing(device);

    setForm({
      name: device.name || "",
      location: device.location || "",
      company:
        device.company === "—" ? "" : device.company || "",
      temperature: String(device.temperature ?? 0),
      status:
        device.status === "Offline" ? "Offline" : "Online",
    });

    setSelected(null);
    setError("");
  };

  // SAVE DEVICE CHANGES
  const saveDevice = async (event) => {
    event.preventDefault();

    if (!editing) return;

    if (!form.name.trim() || !form.location.trim()) {
      setError("Please enter the device name and location.");
      return;
    }

    if (
      !Number.isFinite(Number(form.temperature)) ||
      Number(form.temperature) < 0 ||
      Number(form.temperature) > 150
    ) {
      setError("Enter a valid temperature between 0 and 150°C.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const deviceData = {
        name: form.name.trim(),
        location: form.location.trim(),
        company: form.company.trim(),
        temperature: Number(form.temperature),
        status: form.status,
      };

      await updateDevice(editing, deviceData);

      resetForm();
      await loadDevices();

      showSuccess("Device updated successfully!");
    } catch (err) {
      console.error("Error updating device:", err);
      setError(err.message || "Unable to update device.");
    } finally {
      setSaving(false);
    }
  };

  // OPEN DELETE CONFIRMATION
  const deleteDevice = (device) => {
    setDeviceToDelete(device);
    setSelected(null);
    setError("");
  };

  // CONFIRM FIRESTORE DELETION
  const confirmDelete = async () => {
    if (!deviceToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await deleteDeviceFromFirebase(deviceToDelete);

      setDevices((current) =>
        current.filter(
          (device) =>
            device.firestorePath !== deviceToDelete.firestorePath
        )
      );

      setDeviceToDelete(null);
      showSuccess("Device deleted successfully!");
    } catch (err) {
      console.error("Error deleting device:", err);
      setError(err.message || "Unable to delete device.");
    } finally {
      setDeleting(false);
    }
  };

  // REFRESH DEVICES
  const refreshDevices = () => {
    setSearch("");
    setFilter("All");
    loadDevices();
  };

  return (
    <main className="gg-devices-page">

      {/* PAGE HEADER */}
      <header className="gg-devices-header">
        <div>
          <span className="gg-devices-eyebrow">
            GEYSERGUARD / CONTROL
          </span>

          <h1>Device Management</h1>

          <p>
            Monitor and manage geysers registered by users.
          </p>
        </div>
      </header>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "13px 16px",
            marginBottom: "18px",
            borderRadius: "10px",
            background: "#e9f8ef",
            color: "#187443",
            border: "1px solid #b9e7ca",
          }}
        >
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !editing && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "13px 16px",
            marginBottom: "18px",
            borderRadius: "10px",
            background: "#fff0f0",
            color: "#b42318",
            border: "1px solid #f2c4c4",
          }}
        >
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <section className="gg-device-stats">
        <article>
          <Activity />
          <div>
            <span>Total Devices</span>
            <strong>{devices.length}</strong>
          </div>
        </article>

        <article>
          <Wifi />
          <div>
            <span>Online Devices</span>
            <strong>{onlineCount}</strong>
          </div>
        </article>

        <article>
          <WifiOff />
          <div>
            <span>Offline Devices</span>
            <strong>{offlineCount}</strong>
          </div>
        </article>

        <article>
          <Thermometer />
          <div>
            <span>Average Temperature</span>
            <strong>{averageTemperature}°C</strong>
          </div>
        </article>
      </section>

      {/* REGISTERED DEVICES */}
      <section className="gg-device-panel">
        <div className="gg-device-toolbar">
          <div>
            <h2>Registered Devices</h2>
            <p>
              View and manage users' registered geysers.
            </p>
          </div>

          <div className="gg-device-controls">
            <div className="gg-device-search">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search devices..."
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option>All</option>
              <option>Online</option>
              <option>Offline</option>
            </select>

            <button
              className="gg-device-refresh"
              onClick={refreshDevices}
              title="Refresh devices and reset filters"
              disabled={loading}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {/* DEVICE TABLE */}
        <div className="gg-device-table-wrap">
          <table className="gg-device-table">
            <thead>
              <tr>
                <th>DEVICE</th>
                <th>LOCATION</th>
                <th>COMPANY</th>
                <th>TEMPERATURE</th>
                <th>STATUS</th>
                <th>HEALTH</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="gg-device-empty">
                    <LoaderCircle
                      size={20}
                      style={{
                        display: "inline-block",
                        verticalAlign: "middle",
                        marginRight: "8px",
                      }}
                    />
                    Loading devices...
                  </td>
                </tr>
              ) : filteredDevices.length > 0 ? (
                filteredDevices.map((device) => (
                  <tr
                    key={
                      device.firestorePath ||
                      `${device.ownerUid}-${device.id}`
                    }
                  >
                    <td>
                      <strong>{device.name}</strong>
                      <small>{device.id}</small>
                    </td>

                    <td>
                      <span className="gg-device-location">
                        <MapPin size={14} />
                        {device.location || "—"}
                      </span>
                    </td>

                    <td>{device.company || "—"}</td>

                    <td>{device.temperature ?? 0}°C</td>

                    <td>
                      <span
                        className={`gg-device-status ${
                          device.status === "Online"
                            ? "is-online"
                            : device.status === "Offline"
                            ? "is-offline"
                            : ""
                        }`}
                      >
                        {device.status || "Unknown"}
                      </span>
                    </td>

                    <td>{device.health || "Unknown"}</td>

                    <td>
                      <div className="gg-device-actions">
                        <button
                          title="View"
                          onClick={() => setSelected(device)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => startEdit(device)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => deleteDevice(device)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="gg-device-empty">
                    {devices.length === 0
                      ? "No registered devices found."
                      : "No devices match your search or filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* VIEW DEVICE DETAILS */}
      {selected && (
        <div className="gg-device-overlay">
          <section className="gg-device-modal">
            <button
              className="gg-device-close"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>

            <span className="gg-devices-eyebrow">
              DEVICE DETAILS
            </span>

            <h2>{selected.name}</h2>

            <div className="gg-device-details">
              <p>
                <strong>Device ID:</strong> {selected.id}
              </p>

              <p>
                <strong>Serial Number:</strong>{" "}
                {selected.serialNumber || "—"}
              </p>

              <p>
                <strong>Owner:</strong>{" "}
                {selected.owner || "Unknown"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selected.location || "—"}
              </p>

              <p>
                <strong>Company / Brand:</strong>{" "}
                {selected.company || "—"}
              </p>

              <p>
                <strong>Model / Capacity:</strong>{" "}
                {selected.model || "—"}
              </p>

              <p>
                <strong>Temperature:</strong>{" "}
                {selected.temperature ?? 0}°C
              </p>

              <p>
                <strong>Pressure:</strong>{" "}
                {selected.pressure ?? "—"} bar
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selected.status || "Unknown"}
              </p>

              <p>
                <strong>Health:</strong>{" "}
                {selected.health || "Unknown"}
              </p>

              <p>
                <strong>Last Seen:</strong>{" "}
                {selected.lastSeen || "—"}
              </p>

              <p>
                <strong>Installed On:</strong>{" "}
                {selected.installedOn || "—"}
              </p>

              <p>
                <strong>Alerts:</strong>{" "}
                {selected.alerts ?? 0}
              </p>
            </div>

            <div className="gg-device-form-actions">
              <button
                className="gg-device-cancel-btn"
                onClick={() => setSelected(null)}
              >
                Close
              </button>

              <button
                className="gg-device-primary-btn"
                onClick={() => startEdit(selected)}
              >
                <Pencil size={16} />
                Edit Device
              </button>
            </div>
          </section>
        </div>
      )}

      {/* EDIT DEVICE MODAL */}
      {editing && (
        <div className="gg-device-overlay">
          <section className="gg-device-modal">
            <button
              className="gg-device-close"
              onClick={resetForm}
              disabled={saving}
            >
              <X size={20} />
            </button>

            <span className="gg-devices-eyebrow">
              DEVICE MANAGEMENT
            </span>

            <h2>Edit Device</h2>

            {error && (
              <p
                style={{
                  color: "#b42318",
                  marginBottom: "12px",
                }}
              >
                {error}
              </p>
            )}

            <form onSubmit={saveDevice}>
              <label>
                Device Name
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter device name"
                  required
                />
              </label>

              <label>
                Location
                <input
                  value={form.location}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      location: event.target.value,
                    })
                  }
                  placeholder="Enter location"
                  required
                />
              </label>

              <label>
                Company / Brand
                <input
                  value={form.company}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      company: event.target.value,
                    })
                  }
                  placeholder="Enter company or brand"
                />
              </label>

              <label>
                Temperature (°C)
                <input
                  type="number"
                  min="0"
                  max="150"
                  value={form.temperature}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      temperature: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Device Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value,
                    })
                  }
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </label>

              <div className="gg-device-form-actions">
                <button
                  type="button"
                  className="gg-device-cancel-btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="gg-device-primary-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* DELETE CONFIRMATION POPUP */}
      {deviceToDelete && (
        <div
          className="gg-device-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              setDeviceToDelete(null);
            }
          }}
        >
          <section
            className="gg-device-modal"
            style={{
              maxWidth: "430px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "50%",
                background: "#fff0f0",
                color: "#d92d20",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 18px",
              }}
            >
              <Trash2 size={25} />
            </div>

            <span className="gg-devices-eyebrow">
              DELETE DEVICE
            </span>

            <h2>Are you sure?</h2>

            <p
              style={{
                margin: "12px 0 22px",
                color: "#667085",
              }}
            >
              Do you really want to delete{" "}
              <strong>{deviceToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="gg-device-form-actions">
              <button
                type="button"
                className="gg-device-cancel-btn"
                onClick={() => setDeviceToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="gg-device-primary-btn"
                onClick={confirmDelete}
                disabled={deleting}
                style={{
                  background: "#d92d20",
                  borderColor: "#d92d20",
                  color: "#ffffff",
                }}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
