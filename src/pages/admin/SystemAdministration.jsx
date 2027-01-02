
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Settings,
  Bell,
  ShieldCheck,
  Database,
  Monitor,
  User,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Layout,
  RotateCcw,
} from "lucide-react";

import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import "./SystemAdministration.css";

const DEFAULT_SETTINGS = {
  platformName: "GEYSERGUARD",
  emailNotifications: true,
  safetyNotifications: true,
  maintenanceNotifications: true,
  twoFactor: false,
  sessionTimeout: "30",
  appearance: "light",
  layout: "comfortable",
};

const STORAGE_KEY = "geyserguard_admin_preferences";

function SettingToggle({ label, description, checked, onChange }) {
  return (
    <div className="gg-settings-toggle-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`gg-settings-switch ${checked ? "enabled" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

export default function SystemAdministration() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
        : DEFAULT_SETTINGS;
    } catch (error) {
      console.error("Could not load preferences:", error);
      return DEFAULT_SETTINGS;
    }
  });

  const [saved, setSaved] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Apply the saved preference when Settings opens.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const preferences = stored
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
        : DEFAULT_SETTINGS;

      document.documentElement.dataset.ggAdminAppearance =
        preferences.appearance;

      document.documentElement.dataset.ggAdminLayout =
        preferences.layout;
    } catch (error) {
      console.error("Could not apply saved preferences:", error);
    }
  }, []);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      document.documentElement.dataset.ggAdminAppearance =
        settings.appearance;

      document.documentElement.dataset.ggAdminLayout =
        settings.layout;

      setSaved(true);
    } catch (error) {
      console.error("Could not save preferences:", error);
      alert("Unable to save preferences. Please try again.");
    }
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);

      setSettings(DEFAULT_SETTINGS);

      document.documentElement.dataset.ggAdminAppearance = "light";
      document.documentElement.dataset.ggAdminLayout = "comfortable";

      setSaved(false);
    } catch (error) {
      console.error("Could not reset preferences:", error);
      alert("Unable to reset preferences. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to sign out. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="gg-settings-page">

      <div className="gg-settings-heading">
        <div>
          <span className="gg-settings-eyebrow">
            CONFIGURATION
          </span>

          <h1>System Settings</h1>

          <p>
            Manage your GEYSERGUARD platform preferences and security.
          </p>
        </div>

        <div className="gg-settings-heading-icon">
          <Settings size={28} />
        </div>
      </div>

      {saved && (
        <div className="gg-settings-success">
          <CheckCircle2 size={18} />
          Preferences saved successfully.
        </div>
      )}

      <div className="gg-settings-layout">

        {/* GENERAL SETTINGS */}
        <section className="gg-settings-card">
          <div className="gg-settings-card-heading">
            <div className="gg-settings-icon">
              <Monitor size={20} />
            </div>

            <div>
              <h2>General Settings</h2>
              <p>Basic platform information</p>
            </div>
          </div>

          <div className="gg-settings-field">
            <label>Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) =>
                updateSetting("platformName", e.target.value)
              }
            />
          </div>

          <div className="gg-settings-field">
            <label>Administrator Account</label>
            <input
              type="text"
              value={auth.currentUser?.email || "Not signed in"}
              readOnly
            />
          </div>
        </section>

        {/* APPEARANCE AND LAYOUT */}
        <section className="gg-settings-card">
          <div className="gg-settings-card-heading">
            <div className="gg-settings-icon">
              <Sun size={20} />
            </div>

            <div>
              <h2>Appearance & Layout</h2>
              <p>Personalise your admin portal experience</p>
            </div>
          </div>

          <div className="gg-settings-field">
            <label>Appearance Theme</label>

            <div className="gg-settings-choice-group">
              <button
                type="button"
                className={`gg-settings-choice ${
                  settings.appearance === "light" ? "active" : ""
                }`}
                onClick={() => updateSetting("appearance", "light")}
              >
                <Sun size={18} />
                Light
              </button>

              <button
                type="button"
                className={`gg-settings-choice ${
                  settings.appearance === "dark" ? "active" : ""
                }`}
                onClick={() => updateSetting("appearance", "dark")}
              >
                <Moon size={18} />
                Dark
              </button>
            </div>
          </div>

          <div className="gg-settings-field">
            <label>Layout Density</label>

            <div className="gg-settings-choice-group">
              <button
                type="button"
                className={`gg-settings-choice ${
                  settings.layout === "comfortable" ? "active" : ""
                }`}
                onClick={() =>
                  updateSetting("layout", "comfortable")
                }
              >
                <Layout size={18} />
                Comfortable
              </button>

              <button
                type="button"
                className={`gg-settings-choice ${
                  settings.layout === "compact" ? "active" : ""
                }`}
                onClick={() => updateSetting("layout", "compact")}
              >
                <Monitor size={18} />
                Compact
              </button>
            </div>
          </div>

          <p className="gg-settings-note">
            These preferences apply only to the Admin Portal.
            Select your preferences and click Save Preferences to apply them.
          </p>
        </section>

        {/* NOTIFICATIONS */}
        <section className="gg-settings-card">
          <div className="gg-settings-card-heading">
            <div className="gg-settings-icon">
              <Bell size={20} />
            </div>

            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which notifications you want enabled</p>
            </div>
          </div>

          <SettingToggle
            label="Email Notifications"
            description="Receive platform updates through email."
            checked={settings.emailNotifications}
            onChange={(value) =>
              updateSetting("emailNotifications", value)
            }
          />

          <SettingToggle
            label="Safety Alert Notifications"
            description="Receive notifications about safety events."
            checked={settings.safetyNotifications}
            onChange={(value) =>
              updateSetting("safetyNotifications", value)
            }
          />

          <SettingToggle
            label="Maintenance Notifications"
            description="Receive maintenance activity updates."
            checked={settings.maintenanceNotifications}
            onChange={(value) =>
              updateSetting("maintenanceNotifications", value)
            }
          />
        </section>

        {/* SECURITY */}
        <section className="gg-settings-card">
          <div className="gg-settings-card-heading">
            <div className="gg-settings-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h2>Security Settings</h2>
              <p>Manage account security preferences</p>
            </div>
          </div>

          <SettingToggle
            label="Two-Factor Authentication"
            description="Preference only. Additional authentication setup is not yet connected."
            checked={settings.twoFactor}
            onChange={(value) =>
              updateSetting("twoFactor", value)
            }
          />

          <div className="gg-settings-field">
            <label>Session Timeout</label>

            <select
              value={settings.sessionTimeout}
              onChange={(e) =>
                updateSetting("sessionTimeout", e.target.value)
              }
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
              <option value="120">120 minutes</option>
            </select>
          </div>
        </section>

        {/* SYSTEM INFORMATION */}
        <section className="gg-settings-card">
          <div className="gg-settings-card-heading">
            <div className="gg-settings-icon">
              <Database size={20} />
            </div>

            <div>
              <h2>System Information</h2>
              <p>Platform environment information</p>
            </div>
          </div>

          <div className="gg-system-info-row">
            <span>Platform</span>
            <strong>GEYSERGUARD</strong>
          </div>

          <div className="gg-system-info-row">
            <span>Authentication</span>
            <strong className="gg-system-connected">
              <CheckCircle2 size={15} /> Firebase Auth
            </strong>
          </div>

          <div className="gg-system-info-row">
            <span>Application</span>
            <strong>Admin Portal</strong>
          </div>

          <div className="gg-system-info-row">
            <span>Configuration</span>
            <strong className="gg-system-demo">
              <AlertCircle size={15} /> Browser preferences
            </strong>
          </div>
        </section>

      </div>

      {/* SAVE AND RESET */}
      <div className="gg-settings-save">
        <button
          type="button"
          className="gg-settings-reset-button"
          onClick={handleReset}
        >
          <RotateCcw size={17} />
          Reset Preferences
        </button>

        <button type="button" onClick={handleSave}>
          <Save size={17} />
          Save Preferences
        </button>
      </div>

      {/* LOGOUT */}
      <section className="gg-settings-logout">
        <div className="gg-settings-logout-icon">
          <User size={23} />
        </div>

        <div className="gg-settings-logout-copy">
          <h2>Account Session</h2>
          <p>
            Sign out of your GEYSERGUARD administrator account
            when you have finished your work.
          </p>
        </div>

        <button
          className="gg-settings-logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <LogOut size={17} />
          {loggingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </section>

      <footer className="gg-settings-footer">
        GEYSERGUARD · Intelligent Monitoring. Proactive Protection.
      </footer>
    </div>
  );
}
