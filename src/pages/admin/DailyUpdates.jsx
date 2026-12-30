
import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import "./DailyUpdates.css";

const initialUpdates = [
  {
    id: "UPD-1001",
    title: "Routine Device Inspection",
    category: "Inspection",
    device: "GG-D001",
    author: "Admin",
    date: "2026-12-28",
    status: "Completed",
    description: "Routine inspection completed successfully. Device readings are within the expected operating range.",
  },
  {
    id: "UPD-1002",
    title: "Temperature Monitoring",
    category: "Monitoring",
    device: "GG-D002",
    author: "Safety Team",
    date: "2026-12-29",
    status: "In Progress",
    description: "Temperature readings are being monitored. The team will continue reviewing the device status.",
  },
  {
    id: "UPD-1003",
    title: "Maintenance Follow-up",
    category: "Maintenance",
    device: "GG-D003",
    author: "Maintenance Team",
    date: "2026-12-30",
    status: "Pending",
    description: "A follow-up inspection has been scheduled for the device.",
  },
];

const emptyForm = {
  title: "",
  category: "Inspection",
  device: "",
  author: "Admin",
  date: new Date().toISOString().slice(0, 10),
  status: "Pending",
  description: "",
};

function DailyUpdates() {
  const [updates, setUpdates] = useState(initialUpdates);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedUpdate, setSelectedUpdate] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredUpdates = useMemo(() => {
    return updates.filter((update) => {
      const term = search.toLowerCase();

      const matchesSearch =
        update.title.toLowerCase().includes(term) ||
        update.id.toLowerCase().includes(term) ||
        update.device.toLowerCase().includes(term) ||
        update.author.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "All" ||
        update.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        update.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [updates, search, categoryFilter, statusFilter]);

  const completedCount = updates.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = updates.filter(
    (item) => item.status === "Pending"
  ).length;

  const progressCount = updates.filter(
    (item) => item.status === "In Progress"
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setShowModal(true);
  };

  const openEditModal = (update) => {
    setEditingId(update.id);
    setForm({
      title: update.title,
      category: update.category,
      device: update.device,
      author: update.author,
      date: update.date,
      status: update.status,
      description: update.description,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      setUpdates((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? { ...item, ...form }
            : item
        )
      );
    } else {
      const newUpdate = {
        id: `UPD-${Date.now().toString().slice(-6)}`,
        ...form,
      };

      setUpdates((previous) => [newUpdate, ...previous]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteUpdate = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this update?"
    );

    if (!confirmed) return;

    setUpdates((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (selectedUpdate?.id === id) {
      setSelectedUpdate(null);
    }
  };

  const getStatusClass = (status) => {
    if (status === "Completed") return "completed";
    if (status === "In Progress") return "progress";
    return "pending";
  };

  return (
    <div className="gu-page">

      {/* PAGE HEADER */}
      <div className="gu-header">
        <div>
          <span className="gu-eyebrow">GEYSERGUARD ADMIN</span>
          <h1>Daily Updates</h1>
          <p>Manage and track daily system activities and updates.</p>
        </div>

        <button className="gu-primary-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Update
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="gu-stats">

        <div className="gu-stat-card">
          <div className="gu-stat-icon total">
            <FileText size={22} />
          </div>
          <div>
            <span>Total Updates</span>
            <h2>{updates.length}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon completed">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon progress">
            <Clock size={22} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon pending">
            <AlertCircle size={22} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

      </div>

      {/* FILTERS */}
      <div className="gu-toolbar">

        <div className="gu-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search updates, device or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Inspection">Inspection</option>
          <option value="Monitoring">Monitoring</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Safety">Safety</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="In Progress">In Progress</option>
          <option value="Pending">Pending</option>
        </select>

      </div>

      {/* UPDATES TABLE */}
      <div className="gu-table-card">

        <div className="gu-table-heading">
          <div>
            <h2>Update Records</h2>
            <p>{filteredUpdates.length} records found</p>
          </div>
        </div>

        <div className="gu-table-wrapper">
          <table className="gu-table">

            <thead>
              <tr>
                <th>Update ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Device</th>
                <th>Author</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUpdates.length > 0 ? (
                filteredUpdates.map((update) => (
                  <tr key={update.id}>

                    <td className="gu-id">{update.id}</td>

                    <td className="gu-title-cell">
                      {update.title}
                    </td>

                    <td>{update.category}</td>

                    <td>{update.device}</td>

                    <td>{update.author}</td>

                    <td>
                      <span className="gu-date">
                        <CalendarDays size={14} />
                        {update.date}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`gu-status ${getStatusClass(
                          update.status
                        )}`}
                      >
                        {update.status}
                      </span>
                    </td>

                    <td>
                      <div className="gu-actions">

                        <button
                          title="View"
                          onClick={() => setSelectedUpdate(update)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(update)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete"
                          className="gu-delete-btn"
                          onClick={() => deleteUpdate(update.id)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="gu-empty">
                    No daily updates found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="gu-overlay">
          <div className="gu-modal">

            <div className="gu-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Daily Update" : "Add Daily Update"}
                </h2>
                <p>Enter the update information below.</p>
              </div>

              <button
                className="gu-close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="gu-form-grid">

                <label>
                  Update Title
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Enter update title"
                  />
                </label>

                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>Inspection</option>
                    <option>Monitoring</option>
                    <option>Maintenance</option>
                    <option>Safety</option>
                  </select>
                </label>

                <label>
                  Device ID
                  <input
                    required
                    value={form.device}
                    onChange={(e) =>
                      setForm({ ...form, device: e.target.value })
                    }
                    placeholder="Example: GG-D001"
                  />
                </label>

                <label>
                  Author
                  <input
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    placeholder="Enter author name"
                  />
                </label>

                <label>
                  Date
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </label>

                <label className="gu-full-width">
                  Description
                  <textarea
                    required
                    rows="4"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Describe the daily update..."
                  />
                </label>

              </div>

              <div className="gu-modal-actions">
                <button
                  type="button"
                  className="gu-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="gu-primary-btn">
                  {editingId ? "Save Changes" : "Add Update"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {selectedUpdate && (
        <div className="gu-overlay">
          <div className="gu-modal gu-detail-modal">

            <div className="gu-modal-header">
              <div>
                <span className="gu-eyebrow">UPDATE DETAILS</span>
                <h2>{selectedUpdate.title}</h2>
                <p>{selectedUpdate.id}</p>
              </div>

              <button
                className="gu-close-btn"
                onClick={() => setSelectedUpdate(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="gu-detail-grid">
              <div>
                <span>Category</span>
                <strong>{selectedUpdate.category}</strong>
              </div>

              <div>
                <span>Device</span>
                <strong>{selectedUpdate.device}</strong>
              </div>

              <div>
                <span>Author</span>
                <strong>{selectedUpdate.author}</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{selectedUpdate.date}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedUpdate.status}</strong>
              </div>
            </div>

            <div className="gu-description">
              <h3>Description</h3>
              <p>{selectedUpdate.description}</p>
            </div>

            <div className="gu-modal-actions">
              <button
                className="gu-cancel-btn"
                onClick={() => setSelectedUpdate(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default DailyUpdates;
