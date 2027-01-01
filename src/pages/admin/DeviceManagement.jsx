
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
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
  addDevice,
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
  const [showAdd, setShowAdd] = useState(false);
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
    temperature: "60",
  });

  // Load all users' geysers from Firestore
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

  // Search and filter devices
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

  // Dashboard statistics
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
          (sum, device) => sum + device.temperature,
          0
        ) / onlineDevices.length
      )
    : 0;

  // Display success message
  const showSuccess = (message) => {
    setSuccess(message);

    window.setTimeout(() => {
      setSuccess("");
    }, 3000);
  };

  // Reset add/edit form
  const resetForm = () => {
    setForm({
      name: "",
      location: "",
      company: "",
      temperature: "60",
    });

    setEditing(null);
    setShowAdd(false);
    setError("");
  };

  // Open add device form
  const openAddForm = () => {
    setEditing(null);

    setForm({
      name: "",
      location: "",
      company: "",
      temperature: "60",
    });

    setError("");
    setShowAdd(true);
    setSelected(null);
  };

  // Add or update device
  const saveDevice = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.location.trim()) {
      setError("Please enter the device name and location.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const deviceData = {
        name: form.name.trim(),
        location: form.location.trim(),
        company: form.company.trim(),
        temperature: Number(form.temperature) || 0,
      };

      if (editing) {
        await updateDevice(editing, deviceData);
        showSuccess("Device updated successfully!");
      } else {
        await addDevice(deviceData);
        showSuccess("Device added successfully!");
      }

      resetForm();
      await loadDevices();
    } catch (err) {
      console.error("Error saving device:", err);
      setError(err.message || "Unable to save device.");
    } finally {
      setSaving(false);
    }
  };

  // Open edit form
  const startEdit = (device) => {
    setEditing(device);

    setForm({
      name: device.name || "",
      location: device.location || "",
      company: device.company === "—" ? "" : device.company || "",
      temperature: String(device.temperature ?? 0),
    });

    setSelected(null);
    setError("");
    setShowAdd(true);
  };

  // Open custom delete confirmation
  const deleteDevice = (device) => {
    setDeviceToDelete(device);
    setSelected(null);
    setError("");
  };

  // Confirm deletion in Firestore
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

  // Refresh device records
  const refreshDevices = () => {
    setSearch("");
    setFilter("All");
    loadDevices();
  };

  return (
    <main className="gg-devices-page">
      {/* Page header */}
      <header className="gg-devices-header">
        <div>
          <span className="gg-devices-eyebrow">
            GEYSERGUARD / CONTROL
          </span>

          <h1>Device Management</h1>

          <p>Monitor and manage registered geyser devices.</p>
        </div>

        <button
          className="gg-device-primary-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Device
        </button>
      </header>

      {/* Success notification */}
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

      {/* Error notification */}
      {error && !showAdd && (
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

      {/* Statistics */}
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

      {/* Registered devices */}
      <section className="gg-device-panel">
        <div className="gg-device-toolbar">
          <div>
            <h2>Registered Devices</h2>
            <p>View, edit and monitor your devices.</p>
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
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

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
                        {device.location}
                      </span>
                    </td>

                    <td>{device.company || "—"}</td>

                    <td>{device.temperature}°C</td>

                    <td>
                      <span
                        className={`gg-device-status ${
                          device.status === "Online"
                            ? "is-online"
                            : "is-offline"
                        }`}
                      >
                        {device.status}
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

      {/* Add, edit or view device modal */}
      {(showAdd || selected) && (
        <div
          className="gg-device-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              resetForm();
              setSelected(null);
            }
          }}
        >
          <section className="gg-device-modal">
            <button
              className="gg-device-close"
              onClick={() => {
                resetForm();
                setSelected(null);
              }}
            >
              <X size={20} />
            </button>

            {selected ? (
              <>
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
                    <strong>Owner:</strong> {selected.owner || "Unknown"}
                  </p>

                  <p>
                    <strong>Location:</strong> {selected.location}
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
                    {selected.temperature}°C
                  </p>

                  <p>
                    <strong>Pressure:</strong>{" "}
                    {selected.pressure} bar
                  </p>

                  <p>
                    <strong>Status:</strong> {selected.status}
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
                    <strong>Alerts:</strong> {selected.alerts ?? 0}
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
              </>
            ) : (
              <>
                <span className="gg-devices-eyebrow">
                  DEVICE REGISTER
                </span>

                <h2>
                  {editing ? "Edit Device" : "Add New Device"}
                </h2>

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
                    />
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
                      {saving
                        ? "Saving..."
                        : editing
                        ? "Save Changes"
                        : "Add Device"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {/* Custom delete confirmation popup */}
      {deviceToDelete && (
        <div
          className="gg-device-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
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

            <p style={{ margin: "12px 0 22px", color: "#667085" }}>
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
