
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Authentication
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";

// Admin Layout and Dashboard
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminLayout from "./pages/admin/AdminPortal.jsx";

// Company Management
import CompanyManagement from "./pages/admin/CompanyManagement.jsx";
import CompanyDetails from "./pages/admin/CompanyDetails.jsx";

// User Management
import UserManagement from "./pages/admin/UserManagement.jsx";
import UserDetails from "./pages/admin/UserDetails.jsx";

// Device Management
import DeviceManagement from "./pages/admin/DeviceManagement.jsx";
import DeviceDetails from "./pages/admin/DeviceDetails.jsx";

// Safety Alert Management
import SafetyAlertManagement from "./pages/admin/SafetyAlertManagement.jsx";
import SafetyAlertDetails from "./pages/admin/SafetyAlertDetails.jsx";

// Maintenance Management
import MaintenanceManagement from "./pages/admin/MaintenanceManagement.jsx";
import MaintenanceDetails from "./pages/admin/MaintenanceDetails.jsx";

// Reports and Daily Updates
import ReportsAnalytics from "./pages/admin/ReportsAnalytics.jsx";
import DailyUpdates from "./pages/admin/DailyUpdates.jsx";

// System Settings
import SystemAdministration from "./pages/admin/SystemAdministration.jsx";

// User Portal
import CompanySelection from "./pages/user/CompanySelection.jsx";
import UserDashboard from "./pages/user/UserDashboard.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/user/login" element={<Login />} />

        {/* USER REGISTRATION */}
        <Route path="/register" element={<Register />} />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* ADMIN PORTAL LAYOUT */}
        <Route path="/admin" element={<AdminLayout />}>

          <Route
            index
            element={<Navigate to="/admin/dashboard" replace />}
          />

          {/* COMPANIES */}
          <Route
            path="companies"
            element={<CompanyManagement />}
          />

          <Route
            path="companies/:companyId"
            element={<CompanyDetails />}
          />

          {/* USERS */}
          <Route
            path="users"
            element={<UserManagement />}
          />

          <Route
            path="users/:userId"
            element={<UserDetails />}
          />

          {/* DEVICES */}
          <Route
            path="devices"
            element={<DeviceManagement />}
          />

          <Route
            path="devices/:id"
            element={<DeviceDetails />}
          />

          {/* SAFETY ALERTS */}
          <Route
            path="alerts"
            element={<SafetyAlertManagement />}
          />

          <Route
            path="alerts/:id"
            element={<SafetyAlertDetails />}
          />

          {/* MAINTENANCE */}
          <Route
            path="maintenance"
            element={<MaintenanceManagement />}
          />

          <Route
            path="maintenance/:id"
            element={<MaintenanceDetails />}
          />

          {/* DAILY UPDATES */}
          <Route
            path="daily-updates"
            element={<DailyUpdates />}
          />

          {/* REPORTS */}
          <Route
            path="reports"
            element={<ReportsAnalytics />}
          />

          {/* SYSTEM SETTINGS */}
          <Route
            path="system"
            element={<SystemAdministration />}
          />

        </Route>

        {/* USER PORTAL */}
        <Route
          path="/user/companies"
          element={<CompanySelection />}
        />

        <Route
          path="/user/dashboard"
          element={<UserDashboard />}
        />

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
