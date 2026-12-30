
import React, { useMemo, useState } from "react";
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
} from "lucide-react";

import { getCompanies, addCompany } from "./companyData";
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

  const [companyList, setCompanyList] = useState(() => getCompanies());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const filteredCompanies = useMemo(() => {
    const term = search.toLowerCase().trim();

    return companyList.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(term) ||
        company.code.toLowerCase().includes(term) ||
        company.city.toLowerCase().includes(term);

      const matchesFilter =
        filter === "All" || company.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [companyList, search, filter]);

  const handleAddCompany = (event) => {
    event.preventDefault();
    setError("");

    if (
      companyList.some(
        (company) =>
          company.code.toLowerCase() === form.code.trim().toLowerCase()
      )
    ) {
      setError("This company code already exists.");
      return;
    }

    const newCompany = {
      ...form,
      id: `company-${Date.now()}`,
      name: form.name.trim(),
      code: form.code.trim(),
      registeredOn: new Date().toISOString().split("T")[0],
      users: 0,
      devices: 0,
      onlineDevices: 0,
      alerts: 0,
    };

    try {
      addCompany(newCompany);
      setCompanyList(getCompanies());
      setForm(emptyForm);
      setShowModal(false);
    } catch {
      setError("Unable to save the company. Please try again.");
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
          className="company-primary-button"
          onClick={() => {
            setForm(emptyForm);
            setError("");
            setShowModal(true);
          }}
        >
          <Plus size={17} />
          Add Company
        </button>
      </div>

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

      <div className="company-directory-heading">
        <div>
          <h2>Registered Companies</h2>
          <span>{filteredCompanies.length} companies found</span>
        </div>
      </div>

      <div className="company-directory">
        {filteredCompanies.map((company) => (
          <article className="company-card" key={company.id}>
            <div className="company-card-top">
              <div className="company-logo">
                <Building2 size={25} />
              </div>

              <span
                className={`company-status ${company.status.toLowerCase()}`}
              >
                {company.status}
              </span>
            </div>

            <span className="company-code">{company.code}</span>

            <h3>{company.name}</h3>
            <p className="company-category">{company.category}</p>

            <div className="company-location">
              <MapPin size={15} />
              {company.city}, {company.state}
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
              className="company-view-button"
              onClick={() =>
                navigate(`/admin/companies/${company.id}`)
              }
            >
              <Eye size={16} />
              View Company Details
            </button>
          </article>
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="company-empty">
          No companies match your search.
        </div>
      )}

      {showModal && (
        <div
          className="company-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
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
                <p>Add a company to the management directory.</p>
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
                <p className="company-form-error">{error}</p>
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
                >
                  <CheckCircle2 size={17} />
                  Register Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
