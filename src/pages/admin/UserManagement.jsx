
import React, { useEffect, useState } from "react";

import {
  Users,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Mail,
  Phone,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import {
  getUsers,
  addUser,
  updateUser,
  deleteUser as deleteUserFromFirebase,
} from "./userData";

import "./UserManagement.css";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Custom delete confirmation
  const [userToDelete, setUserToDelete] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    role: "Customer",
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  // Show success notification
  const showSuccess = (message) => {
    setSuccess(message);

    window.setTimeout(() => {
      setSuccess("");
    }, 4000);
  };

  // Load users from Firebase
  useEffect(() => {
    let isMounted = true;

    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUsers();

        if (isMounted) {
          setUsers(data);
        }
      } catch (err) {
        console.error("Error loading users:", err);

        if (isMounted) {
          setError(err.message || "Unable to load users.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""} ${user.role || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditingId(user.id);

    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "Customer",
      status: user.status || "Active",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update user in Firebase
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId !== null) {
        const updatedUser = await updateUser(editingId, form);

        setUsers((previous) =>
          previous.map((user) =>
            user.id === editingId ? updatedUser : user
          )
        );

        if (selectedUser?.id === editingId) {
          setSelectedUser(updatedUser);
        }

        showSuccess("User successfully updated!");
      } else {
        const newUser = await addUser(form);

        setUsers((previous) => [...previous, newUser]);

        showSuccess("User successfully added!");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      console.error("Error saving user:", err);
      setError(err.message || "Unable to save user.");
    } finally {
      setSaving(false);
    }
  };

  // Open custom delete confirmation
  const deleteUser = (user) => {
    setError("");
    setSuccess("");
    setUserToDelete(user);
  };

  // Delete user after confirmation
  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    const user = userToDelete;

    try {
      setDeleting(true);
      setError("");

      await deleteUserFromFirebase(user.id);

      setUsers((previous) =>
        previous.filter((item) => item.id !== user.id)
      );

      if (selectedUser?.id === user.id) {
        setSelectedUser(null);
      }

      setUserToDelete(null);

      showSuccess("User successfully deleted!");
    } catch (err) {
      console.error("Error deleting user:", err);
      setError(err.message || "Unable to delete user.");
    } finally {
      setDeleting(false);
    }
  };

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const managers = users.filter(
    (user) => user.role === "Manager"
  ).length;

  return (
    <div className="um-page">

      {/* Page Header */}
      <div className="um-heading">
        <div>
          <span className="um-eyebrow">
            GEYSERGUARD MANAGEMENT
          </span>

          <h1>User Management</h1>

          <p>Manage registered users and account information.</p>
        </div>

        <button
          type="button"
          className="um-add-btn"
          onClick={openAdd}
        >
          <Plus size={18} /> Add User
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "18px",
            borderRadius: "10px",
            background: "#e8f7ee",
            color: "#176b38",
            border: "1px solid #b8e5c7",
            display: "flex",
            alignItems: "center",
            gap: "9px",
          }}
        >
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && !showModal && !userToDelete && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "18px",
            borderRadius: "10px",
            background: "#fff0f0",
            color: "#a12626",
            border: "1px solid #f0caca",
          }}
        >
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="um-stats">
        <div className="um-stat-card">
          <Users />
          <div>
            <span>Total Users</span>
            <h2>{users.length}</h2>
          </div>
        </div>

        <div className="um-stat-card">
          <Users />
          <div>
            <span>Active Users</span>
            <h2>{activeUsers}</h2>
          </div>
        </div>

        <div className="um-stat-card">
          <Users />
          <div>
            <span>Managers</span>
            <h2>{managers}</h2>
          </div>
        </div>
      </div>

      {/* Registered Users */}
      <section className="um-panel">
        <div className="um-panel-header">
          <div>
            <h2>Registered Users</h2>
            <p>View and manage user accounts.</p>
          </div>

          <div className="um-search">
            <Search size={18} />

            <input
              placeholder="Search users..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="um-table-wrapper">
          <table className="um-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="um-empty">
                    Loading users...
                  </td>
                </tr>
              ) : error && users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="um-empty">
                    {error}
                  </td>
                </tr>
              ) : (
                <>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="um-user">
                          <div className="um-avatar">
                            {(user.name || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <strong>{user.name}</strong>
                        </div>
                      </td>

                      <td>
                        <div className="um-contact">
                          <span>
                            <Mail size={14} /> {user.email}
                          </span>

                          <span>
                            <Phone size={14} />{" "}
                            {user.phone || "Not provided"}
                          </span>
                        </div>
                      </td>

                      <td>{user.role}</td>

                      <td>
                        <span
                          className={`um-status ${(user.status || "").toLowerCase()}`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td>
                        <div className="um-actions">
                          <button
                            type="button"
                            title="View"
                            onClick={() => setSelectedUser(user)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => openEdit(user)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            className="delete"
                            onClick={() => deleteUser(user)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="5" className="um-empty">
                        No users found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit User Modal */}
      {showModal && (
        <div
          className="um-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setShowModal(false);
            }
          }}
        >
          <div className="um-modal">
            <div className="um-modal-header">
              <div>
                <h2>
                  {editingId !== null ? "Edit User" : "Add User"}
                </h2>

                <p>Enter user information.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>

              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />

              <label>Role</label>

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option>Customer</option>
                <option>Manager</option>
              </select>

              <label>Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>

              {error && (
                <p role="alert" style={{ color: "red" }}>
                  {error}
                </p>
              )}

              <div className="um-modal-actions">
                <button
                  type="button"
                  className="um-cancel-btn"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="um-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="um-overlay">
          <div className="um-modal">
            <div className="um-modal-header">
              <h2>User Details</h2>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
              >
                <X />
              </button>
            </div>

            <h3>{selectedUser.name}</h3>

            <p>
              <Mail size={15} /> {selectedUser.email}
            </p>

            <p>
              <Phone size={15} />{" "}
              {selectedUser.phone || "Not provided"}
            </p>

            <p>Role: {selectedUser.role}</p>
            <p>Status: {selectedUser.status}</p>

            <button
              type="button"
              className="um-save-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Popup */}
      {userToDelete && (
        <div
          className="um-overlay"
          style={{ zIndex: 1000 }}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              setUserToDelete(null);
            }
          }}
        >
          <div
            className="um-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            style={{
              maxWidth: "440px",
              width: "calc(100% - 32px)",
              padding: "28px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "rgba(217, 83, 79, 0.12)",
                  color: "#d9534f",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AlertTriangle size={25} />
              </div>

              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={deleting}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <span className="um-eyebrow">
              GEYSERGUARD MANAGEMENT
            </span>

            <h2
              id="delete-user-title"
              style={{
                marginTop: "8px",
                marginBottom: "10px",
              }}
            >
              Delete User?
            </h2>

            <p style={{ lineHeight: "1.6" }}>
              Are you sure you want to delete{" "}
              <strong>{userToDelete.name}</strong>?
            </p>

            <p
              style={{
                fontSize: "13px",
                color: "#d9534f",
                marginTop: "12px",
                marginBottom: "24px",
              }}
            >
              This action cannot be undone.
            </p>

            {error && (
              <p role="alert" style={{ color: "#a12626" }}>
                {error}
              </p>
            )}

            <div
              className="um-modal-actions"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
            >
              <button
                type="button"
                className="um-cancel-btn"
                onClick={() => {
                  setUserToDelete(null);
                  setError("");
                }}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={deleting}
                style={{
                  padding: "11px 18px",
                  border: "none",
                  borderRadius: "9px",
                  background: "#d9534f",
                  color: "#ffffff",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  cursor: deleting ? "not-allowed" : "pointer",
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
