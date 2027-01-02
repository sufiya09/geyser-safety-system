import React, { useState, useEffect } from "react";

import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";

import {
  Thermometer,
  Gauge,
  Droplets,
  Wifi,
  WifiOff,
  RefreshCw,
  Activity,
  ArrowLeft,
  Clock,
} from "lucide-react";

import { auth, db } from "../../firebase/firebase";

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  onSnapshot,
  getDocs,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { useNavigate } from "react-router-dom";

const green = "#263F39";
const sage = "#527C70";
const muted = "#78867D";

export default function LiveMonitoring() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [geysers, setGeysers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // AUTHENTICATION
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setGeysers([]);
        setLoading(false);
        navigate("/", { replace: true });
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // FETCH LIVE DATA FROM FIRESTORE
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
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setGeysers(data);
        setLoading(false);
        setLastUpdated(new Date());
        setError("");
      },
      (err) => {
        console.error("Firestore monitoring error:", err);

        setError(
          "Unable to fetch geyser data. Check your Firebase permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // SIMULATED LIVE READINGS
  useEffect(() => {
    if (!user) return;

    let running = false;

    const updateReadings = async () => {
      if (running) return;

      running = true;

      try {
        const geyserRef = collection(
          db,
          "users",
          user.uid,
          "geysers"
        );

        const snapshot = await getDocs(geyserRef);

        const updates = snapshot.docs.map((item) => {
          const temperature = Math.floor(
            Math.random() * 15 + 30
          );

          const water = Math.floor(
            Math.random() * 70 + 20
          );

          const pressure = Number(
            (Math.random() * 2 + 2).toFixed(1)
          );

          return updateDoc(item.ref, {
            temperature,
            water,
            pressure,
            dataSource: "SIMULATED",
            updatedAt: serverTimestamp(),
          });
        });

        await Promise.all(updates);

      } catch (err) {
        console.error("Simulation error:", err);

        setError(
          "Unable to update simulated readings. Check Firebase permissions."
        );
      } finally {
        running = false;
      }
    };

    // INITIAL UPDATE
    updateReadings();

    // UPDATE EVERY 5 SECONDS
    const interval = setInterval(updateReadings, 5000);

    return () => clearInterval(interval);
  }, [user]);

  // MANUAL REFRESH
  const refreshData = async () => {
    if (!user) return;

    try {
      const geyserRef = collection(
        db,
        "users",
        user.uid,
        "geysers"
      );

      const snapshot = await getDocs(geyserRef);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setGeysers(data);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to refresh monitoring data.");
    }
  };

  // MONITORING CARD
  const MonitoringCard = ({
    icon: Icon,
    title,
    value,
    unit,
    color,
  }) => (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: "1px solid #E5E9E2",
        height: "100%",
      }}
    >
      <Box
        sx={{
          width: 45,
          height: 45,
          bgcolor: `${color}18`,
          color,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={23} />
      </Box>

      <Typography color={muted} fontSize={13} mt={2}>
        {title}
      </Typography>

      <Box display="flex" alignItems="baseline" gap={0.5}>
        <Typography
          fontSize={30}
          fontWeight={850}
          color={green}
        >
          {value ?? "--"}
        </Typography>

        <Typography fontSize={13} color={muted}>
          {unit}
        </Typography>
      </Box>
    </Paper>
  );

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        minHeight: "100vh",
        bgcolor: "#F3F0E6",
      }}
    >
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={4}
      >
        <Box>
          <Button
            startIcon={<ArrowLeft size={17} />}
            onClick={() => navigate("/user/dashboard")}
            sx={{
              color: green,
              textTransform: "none",
              mb: 1,
            }}
          >
            Back to Dashboard
          </Button>

          <Typography
            variant="h4"
            fontWeight={850}
            color={green}
          >
            Live Monitoring
          </Typography>

          <Typography color="text.secondary" fontSize={13}>
            Monitor your geyser performance and readings
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<RefreshCw size={17} />}
          onClick={refreshData}
          sx={{
            bgcolor: green,
            textTransform: "none",
            "&:hover": { bgcolor: sage },
          }}
        >
          Refresh
        </Button>
      </Stack>

      {/* SIMULATION NOTICE */}
      <Alert severity="info" sx={{ mb: 3 }}>
        Demo mode: Readings are simulated and updated every 5 seconds.
        They are not actual sensor measurements.
      </Alert>

      {/* ERROR */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* LOADING */}
      {loading ? (
        <Box textAlign="center" py={8}>
          <CircularProgress sx={{ color: sage }} />

          <Typography mt={2} color={muted}>
            Connecting to Firebase...
          </Typography>
        </Box>
      ) : geysers.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 3,
          }}
        >
          <Droplets size={40} color={sage} />

          <Typography fontWeight={800} mt={2}>
            No geysers registered
          </Typography>

          <Typography color="text.secondary" mt={1}>
            Register a geyser to start monitoring.
          </Typography>

          <Button
            variant="contained"
            onClick={() => navigate("/user/geysers")}
            sx={{ mt: 2, bgcolor: green }}
          >
            My Geysers
          </Button>
        </Paper>
      ) : (
        <>
          {/* CONNECTION INFORMATION */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 3,
              border: "1px solid #E5E9E2",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              spacing={2}
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Wifi color={sage} size={21} />

                <Box>
                  <Typography fontWeight={800} fontSize={14}>
                    Firebase Connected
                  </Typography>

                  <Typography fontSize={11} color={muted}>
                    Real-time database listener active
                  </Typography>
                </Box>
              </Box>

              <Chip
                icon={<Activity size={16} />}
                label="SIMULATED MONITORING"
                color="info"
              />
            </Stack>
          </Paper>

          {/* GEYSER DETAILS */}
          {geysers.map((geyser) => (
            <Box key={geyser.id} mb={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #E5E9E2",
                  mb: 2,
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Box>
                    <Typography
                      fontSize={20}
                      fontWeight={850}
                      color={green}
                    >
                      {geyser.name || "Unnamed Geyser"}
                    </Typography>

                    <Typography color={muted} fontSize={12}>
                      {geyser.brand || "Unknown brand"} ·{" "}
                      {geyser.model || "Unknown model"}
                    </Typography>

                    <Typography color={muted} fontSize={12} mt={0.5}>
                      Location: {geyser.room || "Not specified"}
                    </Typography>
                  </Box>

                  <Chip
                    icon={
                      geyser.status === "Connected"
                        ? <Wifi size={16} />
                        : <WifiOff size={16} />
                    }
                    label={geyser.status || "Unknown"}
                    color={
                      geyser.status === "Connected"
                        ? "success"
                        : "default"
                    }
                  />
                </Stack>
              </Paper>

              {/* LIVE READING CARDS */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}>
                  <MonitoringCard
                    icon={Thermometer}
                    title="Temperature"
                    value={geyser.temperature}
                    unit="°C"
                    color="#E08B43"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <MonitoringCard
                    icon={Droplets}
                    title="Water Level"
                    value={geyser.water}
                    unit="%"
                    color="#3989CA"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <MonitoringCard
                    icon={Gauge}
                    title="Pressure"
                    value={geyser.pressure}
                    unit="bar"
                    color="#8A70B8"
                  />
                </Grid>
              </Grid>

              {/* DEVICE STATUS */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  mt: 2,
                  borderRadius: 3,
                  border: "1px solid #E5E9E2",
                }}
              >
                <Typography
                  fontSize={18}
                  fontWeight={800}
                  color={green}
                  mb={2}
                >
                  Device Information
                </Typography>

                <Stack spacing={2}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography color={muted} fontSize={13}>
                      Device ID
                    </Typography>

                    <Typography fontWeight={700} fontSize={12}>
                      {geyser.id}
                    </Typography>
                  </Box>

                  <Divider />

                  <Box display="flex" justifyContent="space-between">
                    <Typography color={muted} fontSize={13}>
                      Safety field
                    </Typography>

                    <Chip
                      size="small"
                      label={geyser.safety || "Not assessed"}
                      color={
                        geyser.safety === "Safe"
                          ? "success"
                          : geyser.safety === "Warning"
                          ? "warning"
                          : "default"
                      }
                    />
                  </Box>

                  <Divider />

                  <Box display="flex" justifyContent="space-between">
                    <Typography color={muted} fontSize={13}>
                      Data source
                    </Typography>

                    <Chip
                      size="small"
                      color="info"
                      label={
                        geyser.dataSource === "SIMULATED"
                          ? "Simulated"
                          : "Not verified"
                      }
                    />
                  </Box>

                  <Divider />

                  <Box display="flex" justifyContent="space-between">
                    <Typography color={muted} fontSize={13}>
                      Last updated
                    </Typography>

                    <Typography fontSize={12} fontWeight={700}>
                      {geyser.updatedAt?.toDate
                        ? geyser.updatedAt.toDate().toLocaleString()
                        : "Waiting for update"}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Box>
          ))}

          {/* FOOTER */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #E5E9E2",
            }}
          >
            <Stack direction="row" alignItems="center" gap={1}>
              <Clock size={18} color={sage} />

              <Typography fontSize={12} color={muted}>
                Last Firebase update:{" "}
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString()
                  : "Waiting..."}
              </Typography>
            </Stack>

            <Typography fontSize={11} color={muted} mt={1}>
              Demonstration readings only. These values do not establish
              actual geyser conditions or safety.
            </Typography>
          </Paper>
        </>
      )}
    </Box>
  );
}