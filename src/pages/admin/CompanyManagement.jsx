
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Search,
  Eye,
  Users,
  Cpu,
  Plus,
  MapPin,
  X,
  Mail,
  Phone,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  getCompanies,
  addCompany,
  deleteCompany,
} from "./companyData";

import "./CompanyPages.css";

const emptyForm = {
  name: "",
  code: "",
  category: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  address: "",
  contactPerson: "",
  status: "Active",
  description: "",
};

export default function CompanyManagement() {
  const navigate = useNavigate();

  const [companyList, setCompanyList] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Custom delete confirmation popup
  const [companyToDelete, setCompanyToDelete] = useState(null);

  // Load companies from Firebase
  const loadCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCompanies();
      setCompanyList(data);
    } catch (err) {
      console.error("Error loading companies:", err);
      setError(
        "Unable to load companies. Check Firebase connection and permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  // Update form fields
  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Search and filter companies
  const filteredCompanies = useMemo(() => {
    const term = search.toLowerCase().trim();

    return companyList.filter((company) => {
      const matchesSearch =
        (company.name || "").toLowerCase().includes(term) ||
        (company.code || "").toLowerCase().includes(term) ||
        (company.city || "").toLowerCase().includes(term);

      const matchesFilter =
        filter === "All" || company.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [companyList, search, filter]);

  // Add company
  const handleAddCompany = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const companyCode = form.code.trim().toLowerCase();

    if (
      companyList.some(
        (company) =>
          (company.code || "").toLowerCase() === companyCode
      )
    ) {
      setError("This company code already exists.");
      return;
    }

    const newCompany = {
      ...form,
      name: form.name.trim(),
      code: form.code.trim(),
      registeredOn: new Date().toISOString().split("T")[0],
      users: 0,
      devices: 0,
      onlineDevices: 0,
      alerts: 0,
    };

    try {
      setSaving(true);

      const savedCompany = await addCompany(newCompany);

      setCompanyList((previous) => [
        ...previous,
        savedCompany,
      ]);

      setForm(emptyForm);
      setShowModal(false);

      setSuccess("Company successfully added!");

      window.setTimeout(() => {
        setSuccess("");
      }, 4000);
    } catch (err) {
      console.error("Error saving company:", err);
      setError(
        "Unable to save company. Check Firebase permissions."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open custom delete confirmation popup
  const handleDeleteCompany = (company) => {
    setError("");
    setSuccess("");
    setCompanyToDelete(company);
  };

  // Delete company after confirmation
  const confirmDeleteCompany = async () => {
    if (!companyToDelete) return;

    const company = companyToDelete;

    setError("");
    setSuccess("");
    setDeletingId(company.id);

    try {
      await deleteCompany(company.id);

      setCompanyList((previous) =>
        previous.filter((item) => item.id !== company.id)
      );

      setCompanyToDelete(null);
      setSuccess(`${company.name} successfully deleted!`);

      window.setTimeout(() => {
        setSuccess("");
      }, 4000);
    } catch (err) {
      console.error("Error deleting company:", err);
      setError(
        "Unable to delete company. Check Firebase permissions."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = companyList.filter(
    (company) => company.status === "Active"
  ).length;

  const pendingCount = companyList.filter(
    (company) => company.status === "Pending"
  ).length;

  const totalDevices = companyList.reduce(
    (sum, company) => sum + Number(company.devices || 0),
    0
  );

  return (
    <div className="company-page">

      {/* Page Header */}
      <div className="company-page-header">
        <div>
          <span className="company-eyebrow">
            ADMINISTRATION / MANAGEMENT
          </span>

          <h1>Company Management</h1>

          <p>
            Manage registered companies and their GEYSERGUARD accounts.
          </p>
        </div>

        <button
          type="button"
          className="company-primary-button"
          onClick={() => {
            setForm(emptyForm);
            setError("");
            setSuccess("");
            setShowModal(true);
          }}
        >
          <Plus size={17} />
          Add Company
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
      {error && !showModal && !companyToDelete && (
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

      {/* Summary Cards */}
      <div className="company-summary">
        <div>
          <span>Total Companies</span>
          <strong>{companyList.length}</strong>
        </div>

        <div>
          <span>Active Companies</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <span>Pending Approval</span>
          <strong>{pendingCount}</strong>
        </div>

        <div>
          <span>Total Devices</span>
          <strong>{totalDevices}</strong>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="company-toolbar">
        <div className="company-search">
          <Search size={18} />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search company, code or location..."
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Company Directory Heading */}
      <div className="company-directory-heading">
        <div>
          <h2>Registered Companies</h2>
          <span>{filteredCompanies.length} companies found</span>
        </div>
      </div>

      {/* Company List */}
      {loading ? (
        <div className="company-empty">
          Loading companies from Firebase...
        </div>
      ) : error && companyList.length === 0 ? (
        <div className="company-empty">{error}</div>
      ) : (
        <div className="company-directory">
          {filteredCompanies.map((company) => (
            <article className="company-card" key={company.id}>

              <div className="company-card-top">
                <div className="company-logo">
                  <Building2 size={25} />
                </div>

                <span
                  className={`company-status ${(company.status || "Pending").toLowerCase()}`}
                >
                  {company.status || "Pending"}
                </span>
              </div>

              <span className="company-code">
                {company.code || "—"}
              </span>

              <h3>{company.name || "Unnamed Company"}</h3>

              <p className="company-category">
                {company.category || "Not specified"}
              </p>

              <div className="company-location">
                <MapPin size={15} />
                {company.city || "—"}, {company.state || "—"}
              </div>

              <div className="company-card-stats">
                <div>
                  <Users size={16} />
                  <strong>{company.users || 0}</strong>
                  <span>Users</span>
                </div>

                <div>
                  <Cpu size={16} />
                  <strong>{company.devices || 0}</strong>
                  <span>Devices</span>
                </div>
              </div>

              <button
                type="button"
                className="company-view-button"
                onClick={() =>
                  navigate(`/admin/companies/${company.id}`)
                }
              >
                <Eye size={16} />
                View Company Details
              </button>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => handleDeleteCompany(company)}
                disabled={deletingId === company.id}
                style={{
                  width: "100%",
                  marginTop: "9px",
                  padding: "10px 14px",
                  border: "1px solid #e3a5a5",
                  borderRadius: "9px",
                  background: "transparent",
                  color: "#d9534f",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  cursor: "pointer",
                  opacity: deletingId === company.id ? 0.6 : 1,
                }}
              >
                <Trash2 size={16} />
                {deletingId === company.id
                  ? "Deleting..."
                  : "Delete Company"}
              </button>

            </article>
          ))}
        </div>
      )}

      {!loading && !error && filteredCompanies.length === 0 && (
        <div className="company-empty">
          No companies match your search.
        </div>
      )}

      {/* Add Company Modal */}
      {showModal && (
        <div
          className="company-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowModal(false);
            }
          }}
        >
          <div className="company-modal">

            <div className="company-modal-header">
              <div>
                <span className="company-eyebrow">
                  GEYSERGUARD ADMINISTRATION
                </span>

                <h2>Register New Company</h2>

                <p>
                  Add a company to the management directory.
                </p>
              </div>

              <button
                type="button"
                className="company-modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCompany}>

              <div className="company-form-grid">

                <label>
                  Company Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Enter company name"
                    required
                  />
                </label>

                <label>
                  Company Code *
                  <input
                    name="code"
                    value={form.code}
                    onChange={updateField}
                    placeholder="Example: CMP-006"
                    required
                  />
                </label>

                <label>
                  Category *
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    placeholder="Enter category"
                    required
                  />
                </label>

                <label>
                  Contact Person *
                  <input
                    name="contactPerson"
                    value={form.contactPerson}
                    onChange={updateField}
                    placeholder="Contact person's name"
                    required
                  />
                </label>

                <label>
                  Email Address *
                  <span className="company-input-icon">
                    <Mail size={15} />

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={updateField}
                      placeholder="company@email.com"
                      required
                    />
                  </span>
                </label>

                <label>
                  Phone Number *
                  <span className="company-input-icon">
                    <Phone size={15} />

                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={updateField}
                      placeholder="Enter phone number"
                      required
                    />
                  </span>
                </label>

                <label>
                  City *
                  <input
                    name="city"
                    value={form.city}
                    onChange={updateField}
                    placeholder="Enter city"
                    required
                  />
                </label>

                <label>
                  State *
                  <input
                    name="state"
                    value={form.state}
                    onChange={updateField}
                    placeholder="Enter state"
                    required
                  />
                </label>

                <label className="company-form-full">
                  Company Address *
                  <input
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    placeholder="Enter complete address"
                    required
                  />
                </label>

                <label>
                  Account Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>

                <label className="company-form-full">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Enter company description..."
                    rows="3"
                  />
                </label>

              </div>

              {error && (
                <p className="company-form-error">
                  {error}
                </p>
              )}

              <div className="company-form-actions">

                <button
                  type="button"
                  className="company-cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="company-primary-button"
                  disabled={saving}
                >
                  <CheckCircle2 size={17} />
                  {saving ? "Saving..." : "Register Company"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Popup */}
      {companyToDelete && (
        <div
          className="company-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deletingId
            ) {
              setCompanyToDelete(null);
            }
          }}
          style={{ zIndex: 1000 }}
        >
          <div
            className="company-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-company-title"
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
                className="company-modal-close"
                onClick={() => setCompanyToDelete(null)}
                disabled={!!deletingId}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <span className="company-eyebrow">
              GEYSERGUARD ADMINISTRATION
            </span>

            <h2
              id="delete-company-title"
              style={{
                marginTop: "8px",
                marginBottom: "10px",
              }}
            >
              Delete Company?
            </h2>

            <p
              style={{
                lineHeight: "1.6",
                marginBottom: "12px",
              }}
            >
              Are you sure you want to delete{" "}
              <strong>{companyToDelete.name}</strong>?
            </p>

            <p
              style={{
                fontSize: "13px",
                color: "#d9534f",
                marginBottom: "24px",
              }}
            >
              This action cannot be undone.
            </p>

            {error && (
              <p className="company-form-error">
                {error}
              </p>
            )}

            <div
              className="company-form-actions"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
            >
              <button
                type="button"
                className="company-cancel-button"
                onClick={() => {
                  setCompanyToDelete(null);
                  setError("");
                }}
                disabled={!!deletingId}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteCompany}
                disabled={!!deletingId}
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
                  cursor: deletingId ? "not-allowed" : "pointer",
                  opacity: deletingId ? 0.7 : 1,
                }}
              >
                <Trash2 size={16} />
                {deletingId ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
