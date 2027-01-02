import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  Stack,
  CircularProgress,
  Alert
} from "@mui/material";

import {
  ArrowLeft,
  AlertTriangle,
  Thermometer,
  Gauge,
  Droplets,
  WifiOff,
  RefreshCw
} from "lucide-react";

import {
  collection,
  onSnapshot,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase/firebase";

const COLORS = {
  green: "#263F39",
  sage: "#527C70",
  ink: "#263A32",
  muted: "#78867D",
  ivory: "#F3F0E6"
};

// Generate alerts from a geyser's current readings
const generateGeyserAlerts = (geyser) => {
  const alerts = [];

  const deviceName =
    geyser.name ||
    geyser["geyser name"] ||
    geyser.geyserName ||
    "Unnamed Geyser";

  if (
    geyser.temperature !== undefined &&
    geyser.temperature !== null &&
    geyser.temperature !== "" &&
    Number(geyser.temperature) >= 60
  ) {
    alerts.push({
      type: "temperature",
      message: "High temperature detected",
      value: `${geyser.temperature}°C`,
      level: "High"
    });
  }

  if (
    geyser.pressure !== undefined &&
    geyser.pressure !== null &&
    geyser.pressure !== "" &&
    Number(geyser.pressure) >= 3.5
  ) {
    alerts.push({
      type: "pressure",
      message: "High pressure detected",
      value: `${geyser.pressure} bar`,
      level: "High"
    });
  }

  if (
    geyser.water !== undefined &&
    geyser.water !== null &&
    geyser.water !== "" &&
    Number(geyser.water) < 15
  ) {
    alerts.push({
      type: "water",
      message: "Low water level",
      value: `${geyser.water}%`,
      level: "Warning"
    });
  }

  if (
    String(geyser.status || "").toLowerCase() === "offline"
  ) {
    alerts.push({
      type: "offline",
      message: "Device is offline",
      value: "Disconnected",
      level: "Warning"
    });
  }

  if (
    String(geyser.safety || "").toLowerCase() === "warning"
  ) {
    alerts.push({
      type: "safety",
      message: "Device safety status needs attention",
      value: "Attention required",
      level: "Warning"
    });
  }

  return alerts.map((alert) => ({
    ...alert,
    id: `${encodeURIComponent(geyser.id)}_${alert.type}`,
    device: deviceName,
    deviceId: geyser.id,
    temperature: geyser.temperature ?? null,
    pressure: geyser.pressure ?? null,
    company: geyser.company || geyser.brand || "",
    location: geyser.location || ""
  }));
};

export default function SafetyAlerts() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [geysers, setGeysers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check Firebase authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setGeysers([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Listen to the user's geysers in real time
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    setError("");

    const geyserRef = collection(
      db,
      "users",
      user.uid,
      "geysers"
    );

    const unsubscribe = onSnapshot(
      geyserRef,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        setGeysers(data);
        setLoading(false);
      },
      (err) => {
        console.error("Firebase geyser error:", err);

        setError(
          "Unable to load safety data. Check your Firebase permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Generate the currently active alerts
  const alerts = geysers.flatMap((geyser) =>
    generateGeyserAlerts(geyser)
  );

  // Save alerts and update their status in Firestore
  useEffect(() => {
    if (!user || loading) return;

    let cancelled = false;

    const saveAlertsToFirebase = async () => {
      try {
        const alertsRef = collection(
          db,
          "users",
          user.uid,
          "alerts"
        );

        const savedSnapshot = await getDocs(alertsRef);

        if (cancelled) return;

        const savedAlerts = new Map(
          savedSnapshot.docs.map((item) => [
            item.id,
            {
              id: item.id,
              ...item.data()
            }
          ])
        );

        const currentAlerts = geysers.flatMap((geyser) =>
          generateGeyserAlerts(geyser)
        );

        const activeIds = new Set(
          currentAlerts.map((alert) => alert.id)
        );

        // Save or update currently active alerts
        for (const alert of currentAlerts) {
          if (cancelled) return;

          const alertRef = doc(
            db,
            "users",
            user.uid,
            "alerts",
            alert.id
          );

          const existing = savedAlerts.get(alert.id);

          const severity =
            alert.level === "High" ? "High" : "Medium";

          const alertData = {
            userId: user.uid,
            userName: user.displayName || "",
            userEmail: user.email || "",

            geyserId: alert.deviceId,
            deviceId: alert.deviceId,
            device: alert.device,
            deviceName: alert.device,

            company: alert.company,
            location: alert.location,

            type: alert.type,
            title: alert.message,
            message: alert.message,
            description: alert.message,

            value: alert.value,
            temperature: alert.temperature,
            pressure: alert.pressure,

            level: alert.level,
            severity,

            status: "Active",
            updatedAt: serverTimestamp()
          };

          const needsUpdate =
            !existing ||
            existing.status !== "Active" ||
            existing.value !== alert.value ||
            existing.level !== alert.level ||
            existing.temperature !== alert.temperature ||
            existing.pressure !== alert.pressure;

          // Only write when a new alert appears or its data changes
          if (needsUpdate) {
            await setDoc(
              alertRef,
              {
                ...alertData,
                ...(
                  !existing || existing.status !== "Active"
                    ? { createdAt: serverTimestamp() }
                    : {}
                )
              },
              { merge: true }
            );
          }
        }

        // Mark old active alerts as resolved
        for (const saved of savedSnapshot.docs) {
          if (cancelled) return;

          const savedData = saved.data();

          if (
            savedData.status === "Active" &&
            !activeIds.has(saved.id)
          ) {
            await updateDoc(
              doc(
                db,
                "users",
                user.uid,
                "alerts",
                saved.id
              ),
              {
                status: "Resolved",
                updatedAt: serverTimestamp()
              }
            );
          }
        }

        if (!cancelled) {
          console.log("Safety alerts synchronized with Firestore.");
        }
      } catch (err) {
        console.error("Error saving safety alerts:", err);

        if (!cancelled) {
          setError(
            "Unable to save alerts to Firebase. Check your Firestore rules."
          );
        }
      }
    };

    saveAlertsToFirebase();

    return () => {
      cancelled = true;
    };
  }, [user, geysers, loading]);

  // Icon for each alert type
  const getAlertIcon = (type) => {
    switch (type) {
      case "temperature":
        return <Thermometer size={20} />;

      case "pressure":
        return <Gauge size={20} />;

      case "water":
        return <Droplets size={20} />;

      case "offline":
        return <WifiOff size={20} />;

      default:
        return <AlertTriangle size={20} />;
    }
  };

  // Not logged in
  if (!user && !loading) {
    return (
      <Box p={4}>
        <Alert severity="warning">
          Please log in to view safety alerts.
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: COLORS.ivory,
        p: { xs: 2, md: 4 }
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={4}
      >
        <Box>
          <Typography
            fontSize={27}
            fontWeight={800}
            color={COLORS.ink}
          >
            Safety Alerts
          </Typography>

          <Typography fontSize={13} color={COLORS.muted}>
            Real-time warnings from your registered geysers.
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          flexWrap="wrap"
          useFlexGap
        >
          <Button
            variant="outlined"
            startIcon={<ArrowLeft size={17} />}
            onClick={() => navigate("/user/dashboard")}
            sx={{
              color: COLORS.green,
              borderColor: COLORS.green,
              textTransform: "none",
              borderRadius: 2,
              "&:hover": {
                borderColor: COLORS.sage,
                bgcolor: "#E8EEE8"
              }
            }}
          >
            Back to Dashboard
          </Button>

          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={() => window.location.reload()}
            sx={{
              color: COLORS.green,
              borderColor: COLORS.green,
              textTransform: "none",
              borderRadius: 2
            }}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {/* Error Message */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* Success Message */}
      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {/* Alert Summary */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: "1px solid #E5E9E2"
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <AlertTriangle size={32} color="#C49A52" />

          <Box>
            <Typography fontSize={12} color={COLORS.muted}>
              TOTAL ACTIVE ALERTS
            </Typography>

            <Typography
              fontSize={30}
              fontWeight={800}
              color={COLORS.green}
            >
              {alerts.length}
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction="row"
          spacing={2}
          mt={2}
          flexWrap="wrap"
        >
          <Chip
            label={`${alerts.filter((a) => a.level === "High").length} High`}
            color="error"
            size="small"
          />

          <Chip
            label={`${alerts.filter((a) => a.level === "Warning").length} Warnings`}
            color="warning"
            size="small"
          />

          <Chip
            label={`${geysers.length} Registered Devices`}
            color="success"
            size="small"
          />
        </Stack>
      </Paper>

      {/* Loading */}
      {loading ? (
        <Box textAlign="center" py={5}>
          <CircularProgress />

          <Typography mt={2}>
            Loading safety alerts from Firebase...
          </Typography>
        </Box>
      ) : (
        <>
          {/* Alerts List */}
          <Stack spacing={2}>
            {alerts.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: 3,
                  border: "1px solid #E5E9E2"
                }}
              >
                <AlertTriangle
                  size={40}
                  color={COLORS.sage}
                />

                <Typography fontWeight={700} mt={2}>
                  No alerts currently available
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={13}
                  mt={1}
                >
                  No warnings were detected from the current Firebase readings.
                </Typography>
              </Paper>
            ) : (
              alerts.map((alert) => (
                <Paper
                  key={alert.id}
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    border: "1px solid #E5E9E2"
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    flexWrap="wrap"
                    gap={2}
                  >
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                    >
                      <Box
                        sx={{
                          p: 1.2,
                          borderRadius: 2,
                          bgcolor:
                            alert.level === "High"
                              ? "#FCE8E6"
                              : "#FFF4DC",
                          color:
                            alert.level === "High"
                              ? "#C62828"
                              : "#B7791F"
                        }}
                      >
                        {getAlertIcon(alert.type)}
                      </Box>

                      <Box>
                        <Typography
                          fontWeight={750}
                          color={COLORS.ink}
                        >
                          {alert.message}
                        </Typography>

                        <Typography
                          fontSize={12}
                          color="text.secondary"
                        >
                          Device: {alert.device}
                        </Typography>

                        <Typography
                          fontSize={12}
                          color="text.secondary"
                        >
                          Reading: {alert.value}
                        </Typography>
                      </Box>
                    </Stack>

                    <Chip
                      label={alert.level}
                      color={
                        alert.level === "High"
                          ? "error"
                          : "warning"
                      }
                    />
                  </Stack>
                </Paper>
              ))
            )}
          </Stack>

          {/* Alert history information */}
          <Alert severity="info" sx={{ mt: 3 }}>
            Alert history is stored in Firebase for the Admin Portal
            and Reports & Analytics. Resolved alerts are retained
            instead of being deleted.
          </Alert>
        </>
      )}

      {/* Safety Information */}
      <Paper
        elevation={0}
        sx={{
          mt: 3,
          p: 2.5,
          borderRadius: 3,
          bgcolor: "#FFF8E8",
          border: "1px solid #EAD9B5"
        }}
      >
        <Typography
          fontWeight={700}
          color="#765B25"
          mb={1}
        >
          Important Safety Information
        </Typography>

        <Typography color="#765B25" fontSize={13}>
          If a geyser appears unsafe, stop using it and contact a
          qualified technician. Do not attempt electrical or pressure
          repairs yourself.
        </Typography>
      </Paper>

      <Typography
        fontSize={11}
        color="text.secondary"
        mt={2}
      >
        Alert readings are based on database values and configured
        thresholds. They are not verified sensor measurements or a
        guarantee of device safety.
      </Typography>
    </Box>
  );
}