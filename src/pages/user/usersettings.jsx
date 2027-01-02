import React, { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Stack,
  Divider,
  Alert,
  CircularProgress,
  Chip,
  InputAdornment,
} from "@mui/material";

import {
  User,
  Bell,
  ShieldCheck,
  FileText,
  ArrowLeft,
  Save,
  Mail,
  Settings,
  Activity,
  Thermometer,
  Gauge,
  Wrench,
  RotateCcw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase/firebase";

import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";

// --------------------------------------------------
// THEME COLORS
// --------------------------------------------------

const COLORS = {
  background: "#F9F7F1",
  white: "#FFFFFF",
  border: "#E5E5E0",
  primary: "#23422A",
  emerald: "#2E8540",
  text: "#1E2420",
  muted: "#6E7570",
  banner: "#F4EFE2",
};

// --------------------------------------------------
// DEFAULT SETTINGS
// --------------------------------------------------

const initialSettings = {
  displayName: "",
  notifications: true,
  temperatureAlerts: true,
  pressureAlerts: true,
  maintenanceReminders: true,
  reportUpdates: true,
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function UserSettings() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [settings, setSettings] = useState(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // --------------------------------------------------
  // FIREBASE AUTHENTICATION
  // --------------------------------------------------

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setSettings(initialSettings);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // --------------------------------------------------
  // FETCH SETTINGS FROM FIRESTORE
  // --------------------------------------------------

  useEffect(() => {
    if (!user) return;

    const settingsRef = doc(
      db,
      "users",
      user.uid,
      "settings",
      "preferences"
    );

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings({
            ...initialSettings,
            ...snapshot.data(),
            displayName:
              snapshot.data().displayName || user.displayName || "",
          });
        } else {
          setSettings({
            ...initialSettings,
            displayName: user.displayName || "",
          });
        }

        setLoading(false);
      },
      (error) => {
        console.error("Settings loading error:", error);

        setMessage("Unable to load settings. Please check Firebase.");
        setMessageType("error");

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // --------------------------------------------------
  // HANDLE INPUT CHANGES
  // --------------------------------------------------

  const handleChange = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
  };

  // --------------------------------------------------
  // SAVE SETTINGS TO FIRESTORE
  // --------------------------------------------------

  const saveSettings = async () => {
    if (!user) {
      setMessage("Please log in before saving settings.");
      setMessageType("error");
      return;
    }

    const trimmedName = settings.displayName.trim();

    if (!trimmedName) {
      setMessage("Please enter your display name.");
      setMessageType("error");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      // Update Firebase Authentication profile
      if (trimmedName !== (user.displayName || "")) {
        await updateProfile(user, {
          displayName: trimmedName,
        });
      }

      // Save settings in Firestore
      const settingsRef = doc(
        db,
        "users",
        user.uid,
        "settings",
        "preferences"
      );

      await setDoc(
        settingsRef,
        {
          displayName: trimmedName,
          notifications: settings.notifications,
          temperatureAlerts: settings.temperatureAlerts,
          pressureAlerts: settings.pressureAlerts,
          maintenanceReminders: settings.maintenanceReminders,
          reportUpdates: settings.reportUpdates,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setMessage("Settings saved successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Error saving settings:", error);

      setMessage("Unable to save settings. Please try again.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // RESET SETTINGS
  // --------------------------------------------------

  const resetSettings = () => {
    setSettings({
      ...initialSettings,
      displayName: user?.displayName || "",
    });

    setMessage("Default settings restored. Click Save Settings to apply them.");
    setMessageType("info");
  };

  // --------------------------------------------------
  // PREFERENCE ROW COMPONENT
  // --------------------------------------------------

  const Preference = ({
    icon: Icon,
    title,
    description,
    field,
  }) => (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        py: 2,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: "10px",
            backgroundColor: "#F4F7F2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: COLORS.primary,
            flexShrink: 0,
          }}
        >
          <Icon size={20} />
        </Box>

        <Box>
          <Typography
            sx={{
              fontWeight: 600,
              color: COLORS.text,
              fontSize: "14px",
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              color: COLORS.muted,
              fontSize: "12px",
              mt: 0.3,
            }}
          >
            {description}
          </Typography>
        </Box>
      </Stack>

      <Switch
        checked={Boolean(settings[field])}
        onChange={(e) => handleChange(field, e.target.checked)}
        disabled={!settings.notifications}
        sx={{
          "& .MuiSwitch-switchBase.Mui-checked": {
            color: COLORS.emerald,
          },
          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
            backgroundColor: COLORS.emerald,
          },
        }}
      />
    </Box>
  );

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: COLORS.background,
        }}
      >
        <CircularProgress sx={{ color: COLORS.primary }} />
      </Box>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: COLORS.background,
        p: { xs: 2, md: 4 },
      }}
    >
      {/* HEADER */}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: COLORS.primary,
            }}
          >
            User Settings
          </Typography>

          <Typography
            sx={{
              color: COLORS.muted,
              mt: 0.5,
              fontSize: "14px",
            }}
          >
            Manage your profile and application preferences.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<ArrowLeft size={18} />}
          onClick={() => navigate("/user/dashboard")}
          sx={{
            borderColor: COLORS.primary,
            color: COLORS.primary,
            borderRadius: "8px",
            textTransform: "none",
            "&:hover": {
              borderColor: COLORS.emerald,
              backgroundColor: "#F0F5EF",
            },
          }}
        >
          Back to Dashboard
        </Button>
      </Stack>

      {/* MESSAGE */}

      {message && (
        <Alert
          severity={messageType}
          onClose={() => setMessage("")}
          sx={{ mb: 3, borderRadius: "10px" }}
        >
          {message}
        </Alert>
      )}

      {!user && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Please log in to access your settings.
        </Alert>
      )}

      {/* INFORMATION BANNER */}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          backgroundColor: COLORS.banner,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "14px",
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <ShieldCheck color={COLORS.primary} size={25} />

          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: COLORS.primary,
              }}
            >
              Account Preferences
            </Typography>

            <Typography
              sx={{
                fontSize: "13px",
                color: COLORS.muted,
              }}
            >
              Your settings are stored securely in your Firebase account.
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* PROFILE SECTION */}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "14px",
          backgroundColor: COLORS.white,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
          <User color={COLORS.primary} size={22} />

          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              color: COLORS.text,
            }}
          >
            Profile Information
          </Typography>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <Stack spacing={2.5}>
          <TextField
            fullWidth
            label="Display Name"
            value={settings.displayName}
            onChange={(e) =>
              handleChange("displayName", e.target.value)
            }
            placeholder="Enter your name"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <User size={18} color={COLORS.muted} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "9px",
              },
            }}
          />

          <TextField
            fullWidth
            label="Email Address"
            value={user?.email || ""}
            disabled
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Mail size={18} color={COLORS.muted} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "9px",
              },
            }}
          />

          <Box>
            <Chip
              icon={<ShieldCheck size={15} />}
              label="Account Active"
              size="small"
              sx={{
                backgroundColor: "#E8F5E9",
                color: COLORS.emerald,
                fontWeight: 600,
              }}
            />
          </Box>
        </Stack>
      </Paper>

      {/* NOTIFICATION SETTINGS */}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "14px",
          backgroundColor: COLORS.white,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
          <Bell color={COLORS.primary} size={22} />

          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              color: COLORS.text,
            }}
          >
            Notification Preferences
          </Typography>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* MASTER SWITCH */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            py: 2,
          }}
        >
          <Box>
            <Typography
              sx={{ fontWeight: 600, color: COLORS.text }}
            >
              Enable Notifications
            </Typography>

            <Typography
              sx={{ fontSize: "12px", color: COLORS.muted }}
            >
              Turn application notification preferences on or off.
            </Typography>
          </Box>

          <Switch
            checked={settings.notifications}
            onChange={(e) =>
              handleChange("notifications", e.target.checked)
            }
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: COLORS.emerald,
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: COLORS.emerald,
              },
            }}
          />
        </Box>

        <Divider />

        <Preference
          icon={Thermometer}
          title="Temperature Alerts"
          description="Temperature-related alert preference."
          field="temperatureAlerts"
        />

        <Divider />

        <Preference
          icon={Gauge}
          title="Pressure Alerts"
          description="Pressure-related alert preference."
          field="pressureAlerts"
        />

        <Divider />

        <Preference
          icon={Wrench}
          title="Maintenance Reminders"
          description="Preferences for upcoming maintenance reminders."
          field="maintenanceReminders"
        />

        <Divider />

        <Preference
          icon={FileText}
          title="Report Updates"
          description="Preferences for report-related updates."
          field="reportUpdates"
        />
      </Paper>

      {/* APPLICATION INFORMATION */}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "14px",
          backgroundColor: COLORS.white,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
          <Settings color={COLORS.primary} size={22} />

          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              color: COLORS.text,
            }}
          >
            Application Information
          </Typography>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Activity color={COLORS.emerald} size={20} />

            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: "14px" }}>
                Geyser Safety Monitoring
              </Typography>

              <Typography sx={{ fontSize: "12px", color: COLORS.muted }}>
                Application for geyser monitoring and management.
              </Typography>
            </Box>
          </Stack>

          <Divider />

          <Stack direction="row" spacing={2} alignItems="center">
            <ShieldCheck color={COLORS.emerald} size={20} />

            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: "14px" }}>
                Personal Data Storage
              </Typography>

              <Typography sx={{ fontSize: "12px", color: COLORS.muted }}>
                Settings are stored under your individual Firebase user account.
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Paper>

      {/* ACTION BUTTONS */}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: `1px solid ${COLORS.border}`,
          borderRadius: "14px",
          backgroundColor: COLORS.white,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="flex-end"
          spacing={2}
        >
          <Button
            variant="outlined"
            startIcon={<RotateCcw size={17} />}
            onClick={resetSettings}
            disabled={!user || saving}
            sx={{
              borderColor: COLORS.border,
              color: COLORS.text,
              borderRadius: "8px",
              textTransform: "none",
              px: 3,
            }}
          >
            Reset to Default
          </Button>

          <Button
            variant="contained"
            startIcon={<Save size={17} />}
            onClick={saveSettings}
            disabled={!user || saving}
            sx={{
              backgroundColor: COLORS.primary,
              color: COLORS.white,
              borderRadius: "8px",
              textTransform: "none",
              px: 3,
              "&:hover": {
                backgroundColor: COLORS.emerald,
              },
            }}
          >
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}