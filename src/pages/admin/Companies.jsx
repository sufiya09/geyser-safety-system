
import React, { useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  MapPin,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
} from "lucide-react";
import "./Companies.css";

const initialCompanies = [
  {
    id: 1,
    name: "AquaTech Solutions",
    email: "contact@aquatech.com",
    phone: "+91 9876543210",
    location: "Hyderabad",
    devices: 24,
    status: "Active",
  },
  {
    id: 2,
    name: "SafeHome Systems",
    email: "info@safehome.com",
    phone: "+91 9876543211",
    location: "Bengaluru",
    devices: 18,
    status: "Active",
  },
  {
    id: 3,
    name: "WaterCare Industries",
    email: "support@watercare.com",
    phone: "+91 9876543212",
    location: "Chennai",
    devices: 12,
    status: "Inactive",
  },
];

export default function Companies() {
  const [companies, setCompanies] = useState(initialCompanies);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewCompany, setViewCompany] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    location: "",
    devices: 0,
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  const filteredCompanies = companies.filter((company) =>
    `${company.name} ${company.email} ${company.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (company) => {
    setEditingId(company.id);
    setForm({ ...company });
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === "devices" ? Number(value) : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      alert("Company name and email are required.");
      return;
    }

    if (editingId !== null) {
      setCompanies((previous) =>
        previous.map((company) =>
          company.id === editingId ? { ...form, id: editingId } : company
        )
      );
    } else {
      setCompanies((previous) => [
        ...previous,
        { ...form, id: Date.now() },
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteCompany = (id) => {
    if (window.confirm("Are you sure you want to delete this company?")) {
      setCompanies((previous) =>
        previous.filter((company) => company.id !== id)
      );
    }
  };

  const activeCount = companies.filter(
    (company) => company.status === "Active"
  ).length;

  const totalDevices = companies.reduce(
    (total, company) => total + Number(company.devices || 0),
    0
  );

  return (
    <div className="companies-page">
      <div className="companies-heading">
        <div>
          <span className="companies-eyebrow">GEYSERGUARD MANAGEMENT</span>
          <h1>Companies</h1>
          <p>Manage registered companies and their geyser installations.</p>
        </div>

        <button className="company-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Company
        </button>
      </div>

      <div className="company-stats">
        <div className="company-stat-card">
          <div className="company-stat-icon">
            <Building2 />
          </div>
          <div>
            <span>Total Companies</span>
            <h2>{companies.length}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon">
            <CheckCircle />
          </div>
          <div>
            <span>Active Companies</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon">
            <Building2 />
          </div>
          <div>
            <span>Registered Devices</span>
            <h2>{totalDevices}</h2>
          </div>
        </div>
      </div>

      <section className="companies-panel">
        <div className="companies-panel-header">
          <div>
            <h2>Registered Companies</h2>
            <p>View and manage company information.</p>
          </div>

          <div className="company-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="companies-table-wrapper">
          <table className="companies-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Devices</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCompanies.map((company) => (
                <tr key={company.id}>
                  <td>
                    <div className="company-name-cell">
                      <div className="company-avatar">
                        <Building2 size={19} />
                      </div>
                      <strong>{company.name}</strong>
                    </div>
                  </td>

                  <td>
                    <div className="company-contact">
                      <span>
                        <Mail size={14} /> {company.email}
                      </span>
                      <span>
                        <Phone size={14} /> {company.phone}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className="company-location">
                      <MapPin size={15} />
                      {company.location}
                    </span>
                  </td>

                  <td>{company.devices}</td>

                  <td>
                    <span
                      className={`company-status ${
                        company.status === "Active" ? "active" : "inactive"
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>

                  <td>
                    <div className="company-actions">
                      <button
                        title="View"
                        onClick={() => setViewCompany(company)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEditModal(company)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete"
                        className="delete"
                        onClick={() => deleteCompany(company.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCompanies.length === 0 && (
                <tr>
                  <td colSpan="6" className="company-empty">
                    No companies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <div className="company-modal-overlay">
          <div className="company-modal">
            <div className="company-modal-header">
              <div>
                <h2>{editingId ? "Edit Company" : "Add Company"}</h2>
                <p>Enter the company details below.</p>
              </div>

              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Company Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter company name"
                required
              />

              <label>Email Address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
              />

              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />

              <label>Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Enter location"
              />

              <label>Number of Devices</label>
              <input
                name="devices"
                type="number"
                min="0"
                value={form.devices}
                onChange={handleChange}
              />

              <label>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="company-modal-actions">
                <button
                  type="button"
                  className="company-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="company-save-btn">
                  {editingId ? "Save Changes" : "Add Company"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewCompany && (
        <div className="company-modal-overlay">
          <div className="company-modal company-details-modal">
            <div className="company-modal-header">
              <div>
                <h2>Company Details</h2>
                <p>Registered company information.</p>
              </div>
              <button onClick={() => setViewCompany(null)}>
                <X />
              </button>
            </div>

            <div className="company-details">
              <h3>{viewCompany.name}</h3>
              <p><Mail size={16} /> {viewCompany.email}</p>
              <p><Phone size={16} /> {viewCompany.phone || "Not provided"}</p>
              <p><MapPin size={16} /> {viewCompany.location || "Not provided"}</p>
              <p>Devices: {viewCompany.devices}</p>
              <p>
                Status:{" "}
                {viewCompany.status === "Active" ? (
                  <CheckCircle size={16} />
                ) : (
                  <XCircle size={16} />
                )}
                {" "}{viewCompany.status}
              </p>
            </div>

            <button
              className="company-save-btn"
              onClick={() => setViewCompany(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
