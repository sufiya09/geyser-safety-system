
import React, { useEffect, useMemo, useState } from "react";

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

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

import "./DailyUpdates.css";

// ========================================
// GET LOCAL DATE
// ========================================

const getToday = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();

  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

// ========================================
// EMPTY FORM
// ========================================

const createEmptyForm = () => ({
  title: "",
  category: "Inspection",
  device: "",
  author: "Admin",
  date: getToday(),
  status: "Pending",
  description: "",
});

// ========================================
// MAIN DAILY UPDATES COMPONENT
// ========================================

function DailyUpdates() {
  const [updates, setUpdates] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedUpdate, setSelectedUpdate] = useState(null);
  const [editingId, setEditingId] = useState(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(createEmptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ========================================
  // SUCCESS POPUP
  // ========================================

  const showSuccess = (message) => {
    setSuccessMessage(message);

    setTimeout(() => {
      setSuccessMessage("");
    }, 4000);
  };

  // ========================================
  // FIRESTORE REAL-TIME DATA
  // ========================================

  useEffect(() => {
    let unsubscribeUpdates = null;
    let active = true;

    setLoading(true);
    setError("");

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (user) => {
        if (!active) return;

        if (!user) {
          setError("Please log in to access Daily Updates.");
          setLoading(false);
          return;
        }

        unsubscribeUpdates = onSnapshot(
          collection(db, "dailyUpdates"),

          (snapshot) => {
            if (!active) return;

            const records = snapshot.docs.map((document) => {
              const data = document.data();

              return {
                id: document.id,
                displayId:
                  data.displayId ||
                  `UPD-${document.id.slice(0, 6).toUpperCase()}`,
                title: data.title || "",
                category: data.category || "Inspection",
                device: data.device || "—",
                author: data.author || "Admin",
                date: data.date || "",
                status: data.status || "Pending",
                description: data.description || "",
                createdAt: data.createdAt || null,
                updatedAt: data.updatedAt || null,
              };
            });

            records.sort((a, b) => {
              const dateA = a.createdAt?.toMillis
                ? a.createdAt.toMillis()
                : new Date(a.date).getTime();

              const dateB = b.createdAt?.toMillis
                ? b.createdAt.toMillis()
                : new Date(b.date).getTime();

              return dateB - dateA;
            });

            setUpdates(records);
            setLoading(false);
            setError("");
          },

          (err) => {
            console.error("Daily Updates loading error:", err);

            if (active) {
              setError(
                err.message ||
                  "Unable to load daily updates from Firestore."
              );

              setLoading(false);
            }
          }
        );
      },

      (err) => {
        console.error("Authentication error:", err);

        if (active) {
          setError("Unable to verify your login session.");
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      unsubscribeAuth();

      if (unsubscribeUpdates) {
        unsubscribeUpdates();
      }
    };
  }, []);

  // ========================================
  // FILTER RECORDS
  // ========================================

  const filteredUpdates = useMemo(() => {
    return updates.filter((update) => {
      const term = search.toLowerCase();

      const matchesSearch =
        update.title.toLowerCase().includes(term) ||
        update.displayId.toLowerCase().includes(term) ||
        update.device.toLowerCase().includes(term) ||
        update.author.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "All" ||
        update.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        update.status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [updates, search, categoryFilter, statusFilter]);

  // ========================================
  // SUMMARY COUNTS
  // ========================================

  const completedCount = updates.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = updates.filter(
    (item) => item.status === "Pending"
  ).length;

  const progressCount = updates.filter(
    (item) => item.status === "In Progress"
  ).length;

  // ========================================
  // OPEN ADD MODAL
  // ========================================

  const openAddModal = () => {
    setEditingId(null);

    setForm({
      ...createEmptyForm(),
      author:
        auth.currentUser?.displayName ||
        auth.currentUser?.email ||
        "Admin",
    });

    setError("");
    setSuccessMessage("");
    setShowModal(true);
  };

  // ========================================
  // OPEN EDIT MODAL
  // ========================================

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

    setError("");
    setSuccessMessage("");
    setShowModal(true);
  };

  // ========================================
  // ADD OR UPDATE FIRESTORE RECORD
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Please log in again.");
      }

      const isEditing = Boolean(editingId);

      const updateData = {
        title: form.title.trim(),
        category: form.category,
        device: form.device.trim(),
        author: form.author.trim(),
        date: form.date,
        status: form.status,
        description: form.description.trim(),
        updatedAt: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(
          doc(db, "dailyUpdates", editingId),
          updateData
        );
      } else {
        await addDoc(
          collection(db, "dailyUpdates"),
          {
            ...updateData,
            createdAt: serverTimestamp(),
            createdBy: currentUser.uid,
          }
        );
      }

      setShowModal(false);
      setEditingId(null);
      setForm(createEmptyForm());

      showSuccess(
        isEditing
          ? "Daily update updated successfully!"
          : "Daily update added successfully!"
      );

    } catch (err) {
      console.error("Saving daily update failed:", err);

      setError(
        err.message || "Unable to save the daily update."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // OPEN DELETE CONFIRMATION MODAL
  // ========================================

  const deleteUpdate = (update) => {
    setError("");
    setDeleteTarget(update);
  };

  // ========================================
  // CONFIRM DELETE
  // ========================================

  const confirmDelete = async () => {
    if (!deleteTarget || deletingId) return;

    const id = deleteTarget.id;

    try {
      setDeletingId(id);
      setError("");

      await deleteDoc(
        doc(db, "dailyUpdates", id)
      );

      if (selectedUpdate?.id === id) {
        setSelectedUpdate(null);
      }

      setDeleteTarget(null);

      showSuccess("Daily update deleted successfully!");

    } catch (err) {
      console.error("Deleting daily update failed:", err);

      setError(
        err.message || "Unable to delete the daily update."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ========================================
  // STATUS STYLE
  // ========================================

  const getStatusClass = (status) => {
    if (status === "Completed") return "completed";
    if (status === "In Progress") return "progress";
    return "pending";
  };

  // ========================================
  // DISPLAY
  // ========================================

  return (
    <div className="gu-page">

      {/* PAGE HEADER */}

      <div className="gu-header">
        <div>
          <span className="gu-eyebrow">
            GEYSERGUARD ADMIN
          </span>

          <h1>Daily Updates</h1>

          <p>
            Manage and track daily system activities and updates.
          </p>
        </div>

        <button
          className="gu-primary-btn"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Update
        </button>
      </div>

      {/* SUCCESS POPUP */}

      {successMessage && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "15px 22px",
            borderRadius: "10px",
            background: "#e8f5e9",
            color: "#236b38",
            border: "1px solid #b7dfbd",
            boxShadow: "0 5px 20px rgba(0,0,0,0.12)",
            maxWidth: "calc(100% - 48px)",
          }}
        >
          <CheckCircle size={20} />

          <span style={{ fontWeight: 600 }}>
            {successMessage}
          </span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Close notification"
            style={{
              border: "none",
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
              display: "flex",
              marginLeft: "8px",
            }}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          style={{
            padding: "14px 18px",
            marginBottom: "20px",
            borderRadius: "10px",
            background: "#fff0ed",
            color: "#a33b2e",
          }}
        >
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="gu-stats">

        <div className="gu-stat-card">
          <div className="gu-stat-icon total">
            <FileText size={22} />
          </div>

          <div>
            <span>Total Updates</span>
            <h2>{loading ? "..." : updates.length}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon completed">
            <CheckCircle size={22} />
          </div>

          <div>
            <span>Completed</span>
            <h2>{loading ? "..." : completedCount}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon progress">
            <Clock size={22} />
          </div>

          <div>
            <span>In Progress</span>
            <h2>{loading ? "..." : progressCount}</h2>
          </div>
        </div>

        <div className="gu-stat-card">
          <div className="gu-stat-icon pending">
            <AlertCircle size={22} />
          </div>

          <div>
            <span>Pending</span>
            <h2>{loading ? "..." : pendingCount}</h2>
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
            <p>
              {loading
                ? "Loading records..."
                : `${filteredUpdates.length} records found`}
            </p>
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

              {loading ? (
                <tr>
                  <td colSpan="8" className="gu-empty">
                    Loading daily updates...
                  </td>
                </tr>
              ) : filteredUpdates.length > 0 ? (
                filteredUpdates.map((update) => (
                  <tr key={update.id}>

                    <td className="gu-id">
                      {update.displayId}
                    </td>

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
                          onClick={() => deleteUpdate(update)}
                          disabled={deletingId === update.id}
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
                  {editingId
                    ? "Edit Daily Update"
                    : "Add Daily Update"}
                </h2>

                <p>Enter the update information below.</p>
              </div>

              <button
                type="button"
                className="gu-close-btn"
                onClick={() => setShowModal(false)}
                disabled={saving}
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
                      setForm({
                        ...form,
                        title: e.target.value,
                      })
                    }
                    placeholder="Enter update title"
                  />
                </label>

                <label>
                  Category

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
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
                      setForm({
                        ...form,
                        device: e.target.value,
                      })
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
                      setForm({
                        ...form,
                        author: e.target.value,
                      })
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
                      setForm({
                        ...form,
                        date: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Status

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value,
                      })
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
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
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
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="gu-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Add Update"}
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
                <span className="gu-eyebrow">
                  UPDATE DETAILS
                </span>

                <h2>{selectedUpdate.title}</h2>

                <p>{selectedUpdate.displayId}</p>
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

      {/* DELETE CONFIRMATION MODAL */}

      {deleteTarget && (
        <div
          className="gu-overlay"
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              deletingId === null
            ) {
              setDeleteTarget(null);
            }
          }}
        >

          <div className="gu-modal">

            <div className="gu-modal-header">

              <div>
                <span className="gu-eyebrow">
                  CONFIRM DELETION
                </span>

                <h2>Delete Daily Update?</h2>

                <p>
                  Are you sure you want to delete this daily update?
                  This action cannot be undone.
                </p>
              </div>

              <button
                type="button"
                className="gu-close-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
              >
                <X size={20} />
              </button>

            </div>

            <div className="gu-description">
              <h3>{deleteTarget.title}</h3>

              <p>
                Update ID: {deleteTarget.displayId}
              </p>
            </div>

            <div className="gu-modal-actions">

              <button
                type="button"
                className="gu-cancel-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="gu-primary-btn"
                onClick={confirmDelete}
                disabled={deletingId !== null}
                style={{
                  background: "#b83232",
                  borderColor: "#b83232",
                }}
              >
                {deletingId !== null
                  ? "Deleting..."
                  : "Yes, Delete"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default DailyUpdates;
