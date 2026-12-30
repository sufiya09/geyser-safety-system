
import React, { useState } from "react";
import {
  Search,
  Plus,
  Wrench,
  Eye,
  Pencil,
  Trash2,
  X,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import "./MaintenancePages.css";

const initialTasks = [
  {
    id: "MNT-1001",
    device: "GG-D001",
    company: "Aqua Systems",
    technician: "Rahul Kumar",
    type: "Routine Inspection",
    date: "2026-12-28",
    priority: "Medium",
    status: "Scheduled",
    description: "Regular device inspection and performance check.",
  },
  {
    id: "MNT-1002",
    device: "GG-D002",
    company: "Green Energy Ltd",
    technician: "Ayesha Khan",
    type: "Sensor Repair",
    date: "2026-12-29",
    priority: "High",
    status: "In Progress",
    description: "Inspect sensor readings and resolve connection issues.",
  },
  {
    id: "MNT-1003",
    device: "GG-D003",
    company: "Smart Water Co",
    technician: "Mohammed Ali",
    type: "Filter Replacement",
    date: "2026-12-30",
    priority: "Low",
    status: "Completed",
    description: "Replace the scheduled filter and verify operation.",
  },
];

const emptyForm = {
  device: "",
  company: "",
  technician: "",
  type: "",
  date: "",
  priority: "Medium",
  status: "Scheduled",
  description: "",
};

export default function MaintenanceManagement() {
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewTask, setViewTask] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredTasks = tasks.filter((task) => {
    const query = search.toLowerCase();

    const matchesSearch =
      task.id.toLowerCase().includes(query) ||
      task.device.toLowerCase().includes(query) ||
      task.company.toLowerCase().includes(query) ||
      task.technician.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({
      device: task.device,
      company: task.company,
      technician: task.technician,
      type: task.type,
      date: task.date,
      priority: task.priority,
      status: task.status,
      description: task.description,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId ? { ...task, ...form } : task
        )
      );
    } else {
      const newTask = {
        id: `MNT-${Date.now().toString().slice(-6)}`,
        ...form,
      };
      setTasks((current) => [newTask, ...current]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteTask = (id) => {
    if (window.confirm("Delete this maintenance task?")) {
      setTasks((current) => current.filter((task) => task.id !== id));
    }
  };

  const updateStatus = (id, status) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, status } : task
      )
    );
  };

  return (
    <div className="gm-page">
      <div className="gm-header">
        <div>
          <span className="gm-eyebrow">DEVICE OPERATIONS</span>
          <h1>Maintenance Management</h1>
          <p>Schedule, monitor and manage device maintenance tasks.</p>
        </div>

        <button className="gm-primary-btn" onClick={openAdd}>
          <Plus size={18} /> Add Maintenance
        </button>
      </div>

      <div className="gm-stats">
        <div className="gm-stat-card">
          <span className="gm-stat-icon"><Wrench /></span>
          <div><p>Total Tasks</p><h2>{tasks.length}</h2></div>
        </div>
        <div className="gm-stat-card">
          <span className="gm-stat-icon"><Clock /></span>
          <div><p>Scheduled</p><h2>{tasks.filter(t => t.status === "Scheduled").length}</h2></div>
        </div>
        <div className="gm-stat-card">
          <span className="gm-stat-icon"><AlertTriangle /></span>
          <div><p>In Progress</p><h2>{tasks.filter(t => t.status === "In Progress").length}</h2></div>
        </div>
        <div className="gm-stat-card">
          <span className="gm-stat-icon"><CheckCircle /></span>
          <div><p>Completed</p><h2>{tasks.filter(t => t.status === "Completed").length}</h2></div>
        </div>
      </div>

      <div className="gm-toolbar">
        <div className="gm-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search device, company or technician..."
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Scheduled">Scheduled</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="gm-table-card">
        <div className="gm-table-heading">
          <div>
            <h2>Maintenance Tasks</h2>
            <p>{filteredTasks.length} tasks found</p>
          </div>
        </div>

        <div className="gm-table-scroll">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Task ID</th>
                <th>Device</th>
                <th>Company</th>
                <th>Technician</th>
                <th>Schedule</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td><strong>{task.id}</strong></td>
                  <td>{task.device}</td>
                  <td>{task.company}</td>
                  <td>{task.technician}</td>
                  <td><Calendar size={14} /> {task.date}</td>
                  <td>
                    <span className={`gm-priority gm-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`gm-status gm-status-${task.status.toLowerCase().replace(" ", "-")}`}
                      value={task.status}
                      onChange={(e) => updateStatus(task.id, e.target.value)}
                    >
                      <option>Scheduled</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </td>
                  <td>
                    <div className="gm-actions">
                      <button title="View" onClick={() => setViewTask(task)}><Eye size={17} /></button>
                      <button title="Edit" onClick={() => openEdit(task)}><Pencil size={17} /></button>
                      <button title="Delete" onClick={() => deleteTask(task.id)}><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTasks.length === 0 && (
                <tr><td colSpan="8" className="gm-empty">No maintenance tasks found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="gm-overlay">
          <form className="gm-modal" onSubmit={handleSubmit}>
            <div className="gm-modal-heading">
              <div>
                <h2>{editingId ? "Edit Maintenance" : "Add Maintenance"}</h2>
                <p>Enter the maintenance task details.</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)}><X /></button>
            </div>

            <div className="gm-form-grid">
              <label>Device ID
                <input required value={form.device} onChange={e => setForm({...form, device:e.target.value})} placeholder="GG-D001" />
              </label>
              <label>Company
                <input required value={form.company} onChange={e => setForm({...form, company:e.target.value})} placeholder="Company name" />
              </label>
              <label>Technician
                <input required value={form.technician} onChange={e => setForm({...form, technician:e.target.value})} placeholder="Technician name" />
              </label>
              <label>Maintenance Type
                <input required value={form.type} onChange={e => setForm({...form, type:e.target.value})} placeholder="Inspection / Repair" />
              </label>
              <label>Scheduled Date
                <input required type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})} />
              </label>
              <label>Priority
                <select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </label>
              <label>Status
                <select value={form.status} onChange={e => setForm({...form, status:e.target.value})}>
                  <option>Scheduled</option><option>In Progress</option><option>Completed</option>
                </select>
              </label>
              <label className="gm-full">Description
                <textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} rows="3" />
              </label>
            </div>

            <div className="gm-modal-actions">
              <button type="button" className="gm-cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="gm-primary-btn">{editingId ? "Save Changes" : "Create Task"}</button>
            </div>
          </form>
        </div>
      )}

      {viewTask && (
        <div className="gm-overlay" onClick={() => setViewTask(null)}>
          <div className="gm-modal gm-view-modal" onClick={e => e.stopPropagation()}>
            <div className="gm-modal-heading">
              <div><h2>Maintenance Details</h2><p>{viewTask.id}</p></div>
              <button onClick={() => setViewTask(null)}><X /></button>
            </div>
            <div className="gm-detail-list">
              <p><strong>Device:</strong> {viewTask.device}</p>
              <p><strong>Company:</strong> {viewTask.company}</p>
              <p><strong>Technician:</strong> {viewTask.technician}</p>
              <p><strong>Type:</strong> {viewTask.type}</p>
              <p><strong>Date:</strong> {viewTask.date}</p>
              <p><strong>Priority:</strong> {viewTask.priority}</p>
              <p><strong>Status:</strong> {viewTask.status}</p>
              <p><strong>Description:</strong> {viewTask.description || "No description provided."}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
