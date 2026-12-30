
import React, { useMemo, useState } from "react";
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
} from "lucide-react";
import "./DevicePages.css";

const initialDevices = [
  {
    id: "GG-D001",
    name: "Geyser Unit 01",
    location: "Hyderabad",
    company: "AquaTech",
    temperature: 65,
    status: "Online",
    health: "Good",
    lastSeen: "Just now",
  },
  {
    id: "GG-D002",
    name: "Geyser Unit 02",
    location: "Secunderabad",
    company: "HeatPro",
    temperature: 72,
    status: "Online",
    health: "Warning",
    lastSeen: "2 min ago",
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
  },
  {
    id: "GG-D004",
    name: "Geyser Unit 04",
    location: "Nizamabad",
    company: "SafeHeat",
    temperature: 58,
    status: "Online",
    health: "Good",
    lastSeen: "5 min ago",
  },
];

export default function DeviceManagement() {
  const [devices, setDevices] = useState(initialDevices);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    name: "",
    location: "",
    company: "",
    temperature: "60",
  });

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const matchesSearch = [
        device.id,
        device.name,
        device.location,
        device.company,
      ].join(" ").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || device.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [devices, search, filter]);

  const onlineCount = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineCount = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  const resetForm = () => {
    setForm({
      name: "",
      location: "",
      company: "",
      temperature: "60",
    });
    setEditing(null);
    setShowAdd(false);
  };

  const saveDevice = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.location.trim()) {
      alert("Please enter the device name and location.");
      return;
    }

    if (editing) {
      setDevices((current) =>
        current.map((device) =>
          device.id === editing.id
            ? {
                ...device,
                ...form,
                temperature: Number(form.temperature) || 0,
              }
            : device
        )
      );
    } else {
      const newDevice = {
        id: `GG-D${String(Date.now()).slice(-4)}`,
        ...form,
        temperature: Number(form.temperature) || 0,
        status: "Online",
        health: "Good",
        lastSeen: "Just now",
      };

      setDevices((current) => [newDevice, ...current]);
    }

    resetForm();
  };

  const startEdit = (device) => {
    setEditing(device);
    setForm({
      name: device.name,
      location: device.location,
      company: device.company,
      temperature: String(device.temperature),
    });
    setShowAdd(true);
    setSelected(null);
  };

  const deleteDevice = (id) => {
    if (window.confirm("Are you sure you want to delete this device?")) {
      setDevices((current) =>
        current.filter((device) => device.id !== id)
      );
      setSelected(null);
    }
  };

  const toggleStatus = (id) => {
    setDevices((current) =>
      current.map((device) =>
        device.id === id
          ? {
              ...device,
              status:
                device.status === "Online" ? "Offline" : "Online",
              lastSeen: "Updated just now",
            }
          : device
      )
    );
  };

  return (
    <main className="gg-devices-page">
      <header className="gg-devices-header">
        <div>
          <span className="gg-devices-eyebrow">GEYSERGUARD / CONTROL</span>
          <h1>Device Management</h1>
          <p>Monitor and manage registered geyser devices.</p>
        </div>

        <button
          className="gg-device-primary-btn"
          onClick={() => {
            setEditing(null);
            setForm({
              name: "",
              location: "",
              company: "",
              temperature: "60",
            });
            setShowAdd(true);
          }}
        >
          <Plus size={18} /> Add Device
        </button>
      </header>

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
            <strong>
              {devices.filter((d) => d.status === "Online").length
                ? Math.round(
                    devices
                      .filter((d) => d.status === "Online")
                      .reduce((sum, d) => sum + d.temperature, 0) /
                      onlineCount
                  )
                : 0}
              °C
            </strong>
          </div>
        </article>
      </section>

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
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search devices..."
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option>All</option>
              <option>Online</option>
              <option>Offline</option>
            </select>

            <button
              className="gg-device-refresh"
              onClick={() => {
                setSearch("");
                setFilter("All");
              }}
              title="Reset filters"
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
              {filteredDevices.map((device) => (
                <tr key={device.id}>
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

                  <td>{device.health}</td>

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
                        onClick={() => deleteDevice(device.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDevices.length === 0 && (
                <tr>
                  <td colSpan="7" className="gg-device-empty">
                    No devices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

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
                <span className="gg-devices-eyebrow">DEVICE DETAILS</span>
                <h2>{selected.name}</h2>

                <div className="gg-device-details">
                  <p><strong>ID:</strong> {selected.id}</p>
                  <p><strong>Location:</strong> {selected.location}</p>
                  <p><strong>Company:</strong> {selected.company || "—"}</p>
                  <p><strong>Temperature:</strong> {selected.temperature}°C</p>
                  <p><strong>Status:</strong> {selected.status}</p>
                  <p><strong>Health:</strong> {selected.health}</p>
                  <p><strong>Last seen:</strong> {selected.lastSeen}</p>
                </div>

                <button
                  className="gg-device-primary-btn"
                  onClick={() => toggleStatus(selected.id)}
                >
                  Toggle demo status
                </button>
              </>
            ) : (
              <>
                <span className="gg-devices-eyebrow">DEVICE REGISTER</span>
                <h2>{editing ? "Edit Device" : "Add New Device"}</h2>

                <form onSubmit={saveDevice}>
                  <label>
                    Device Name
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Enter device name"
                      required
                    />
                  </label>

                  <label>
                    Location
                    <input
                      value={form.location}
                      onChange={(e) =>
                        setForm({ ...form, location: e.target.value })
                      }
                      placeholder="Enter location"
                      required
                    />
                  </label>

                  <label>
                    Company
                    <input
                      value={form.company}
                      onChange={(e) =>
                        setForm({ ...form, company: e.target.value })
                      }
                      placeholder="Enter company"
                    />
                  </label>

                  <label>
                    Temperature (°C)
                    <input
                      type="number"
                      min="0"
                      max="150"
                      value={form.temperature}
                      onChange={(e) =>
                        setForm({ ...form, temperature: e.target.value })
                      }
                    />
                  </label>

                  <div className="gg-device-form-actions">
                    <button
                      type="button"
                      className="gg-device-cancel-btn"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="gg-device-primary-btn"
                    >
                      {editing ? "Save Changes" : "Add Device"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
