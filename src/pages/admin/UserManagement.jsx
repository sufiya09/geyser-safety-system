
import React, { useState } from "react";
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
} from "lucide-react";
import "./UserManagement.css";

const initialUsers = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 9876543210",
    role: "Customer",
    status: "Active",
  },
  {
    id: 2,
    name: "Priya Reddy",
    email: "priya@example.com",
    phone: "+91 9876543211",
    role: "Manager",
    status: "Active",
  },
  {
    id: 3,
    name: "Arjun Kumar",
    email: "arjun@example.com",
    phone: "+91 9876543212",
    role: "Customer",
    status: "Inactive",
  },
];

export default function UserManagement() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    role: "Customer",
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditingId(user.id);
    setForm({ ...user });
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (editingId !== null) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingId
            ? { ...form, id: editingId }
            : user
        )
      );
    } else {
      setUsers((previous) => [
        ...previous,
        { ...form, id: Date.now() },
      ]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteUser = (id) => {
    if (window.confirm("Delete this user?")) {
      setUsers((previous) =>
        previous.filter((user) => user.id !== id)
      );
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
      <div className="um-heading">
        <div>
          <span className="um-eyebrow">GEYSERGUARD MANAGEMENT</span>
          <h1>User Management</h1>
          <p>Manage registered users and account information.</p>
        </div>

        <button className="um-add-btn" onClick={openAdd}>
          <Plus size={18} /> Add User
        </button>
      </div>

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
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="um-user">
                      <div className="um-avatar">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{user.name}</strong>
                    </div>
                  </td>

                  <td>
                    <div className="um-contact">
                      <span><Mail size={14} /> {user.email}</span>
                      <span><Phone size={14} /> {user.phone || "Not provided"}</span>
                    </div>
                  </td>

                  <td>{user.role}</td>

                  <td>
                    <span className={`um-status ${user.status.toLowerCase()}`}>
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className="um-actions">
                      <button title="View" onClick={() => setSelectedUser(user)}>
                        <Eye size={17} />
                      </button>

                      <button title="Edit" onClick={() => openEdit(user)}>
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete"
                        className="delete"
                        onClick={() => deleteUser(user.id)}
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
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <div className="um-overlay">
          <div className="um-modal">
            <div className="um-modal-header">
              <div>
                <h2>{editingId ? "Edit User" : "Add User"}</h2>
                <p>Enter user information.</p>
              </div>
              <button onClick={() => setShowModal(false)}>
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
              <select name="role" value={form.role} onChange={handleChange}>
                <option>Customer</option>
                <option>Manager</option>
                <option>Admin</option>
              </select>

              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option>Active</option>
                <option>Inactive</option>
              </select>

              <div className="um-modal-actions">
                <button
                  type="button"
                  className="um-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="um-save-btn">
                  {editingId ? "Save Changes" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="um-overlay">
          <div className="um-modal">
            <div className="um-modal-header">
              <h2>User Details</h2>
              <button onClick={() => setSelectedUser(null)}>
                <X />
              </button>
            </div>

            <h3>{selectedUser.name}</h3>
            <p><Mail size={15} /> {selectedUser.email}</p>
            <p><Phone size={15} /> {selectedUser.phone || "Not provided"}</p>
            <p>Role: {selectedUser.role}</p>
            <p>Status: {selectedUser.status}</p>

            <button
              className="um-save-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
