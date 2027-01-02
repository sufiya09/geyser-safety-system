import React, { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Stack,
  Divider,
  Alert,
  CircularProgress,
  IconButton
} from "@mui/material";

import {
  Download,
  FileText,
  Activity,
  Droplets,
  Wifi,
  WifiOff,
  AlertTriangle,
  CalendarDays,
  Trash2,
  Save,
  ArrowLeft
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase/firebase";

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

const COLORS = {
  background: "#F9F7F1",
  white: "#FFFFFF",
  border: "#E5E5E0",
  primary: "#23422A",
  emerald: "#2E8540",
  text: "#1E2420",
  muted: "#6E7570",
  beige: "#F4EFE2"
};

export default function Reports() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [geysers, setGeysers] = useState([]);
  const [readings, setReadings] = useState({});
  const [maintenance, setMaintenance] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Firebase authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);

      if (!currentUser) {
        setGeysers([]);
        setReadings({});
        setMaintenance([]);
        setAlerts([]);
        setReports([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch main Firestore collections
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    setError("");

    const base = ["users", user.uid];

    const unsubscribers = [];

    const listen = (path, callback, errorMessage) => {
      const unsubscribe = onSnapshot(
        collection(db, ...path),
        snapshot => {
          callback(snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
          })));
        },
        err => {
          console.error(err);
          setError(errorMessage);
        }
      );

      unsubscribers.push(unsubscribe);
    };

    listen(
      [...base, "geysers"],
      data => {
        setGeysers(data);
        setLoading(false);
      },
      "Unable to load geysers."
    );

    listen(
      [...base, "maintenance"],
      setMaintenance,
      "Unable to load maintenance records."
    );

    listen(
      [...base, "alerts"],
      setAlerts,
      "Unable to load alerts."
    );

    listen(
      [...base, "reports"],
      data => {
        data.sort(
          (a, b) =>
            (b.createdAt?.seconds || 0) -
            (a.createdAt?.seconds || 0)
        );

        setReports(data);
      },
      "Unable to load saved reports."
    );

    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe());
    };
  }, [user]);

  // Fetch readings separately for each geyser
  useEffect(() => {
    if (!user) return;

    setReadings({});

    const unsubscribers = geysers.map(geyser => {
      const readingsRef = collection(
        db,
        "users",
        user.uid,
        "geysers",
        geyser.id,
        "readings"
      );

      return onSnapshot(
        readingsRef,
        snapshot => {
          const data = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
          }));

          data.sort((a, b) => {
            const timeA = a.timestamp?.seconds || 0;
            const timeB = b.timestamp?.seconds || 0;
            return timeB - timeA;
          });

          setReadings(previous => ({
            ...previous,
            [geyser.id]: data
          }));
        },
        err => {
          console.error(err);
          setError(
            `Unable to load readings for ${geyser.name || "a geyser"}.`
          );
        }
      );
    });

    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe());
    };
  }, [user, geysers]);

  // Summary calculations
  const connected = geysers.filter(
    g => g.status === "Connected"
  ).length;

  const offline = geysers.length - connected;

  const warnings = geysers.filter(
    g => g.safety === "Warning"
  ).length;

  const totalReadings = Object.values(readings).reduce(
    (total, items) => total + items.length,
    0
  );

  const completedMaintenance = maintenance.filter(
    item => item.status === "Completed"
  ).length;

  // Prepare report data
  const createReportData = () => {
    const geyserDetails = geysers.map(geyser => {
      const deviceReadings = readings[geyser.id] || [];

      return {
        id: geyser.id,
        name: geyser.name || "Unnamed Geyser",
        brand: geyser.brand || "",
        model: geyser.model || "",
        room: geyser.room || "",
        status: geyser.status || "Unknown",
        safety: geyser.safety || "Unknown",
        totalReadings: deviceReadings.length,
        latestReading: deviceReadings[0] || null
      };
    });

    const allReadings = Object.values(readings).flat();

    const hasSimulatedData = allReadings.some(
      item => item.dataSource === "SIMULATED"
    );

    return {
      generatedAt: new Date().toISOString(),
      dataSource: hasSimulatedData
        ? "Includes simulated monitoring readings"
        : "Firestore stored readings",
      summary: {
        totalGeysers: geysers.length,
        connectedGeysers: connected,
        offlineGeysers: offline,
        safetyWarnings: warnings,
        totalReadings,
        maintenanceRecords: maintenance.length,
        completedMaintenance
      },
      geysers: geyserDetails,
      maintenance,
      alerts,
      readings: allReadings
    };
  };

  // Download JSON report
  const downloadReport = () => {
    const report = createReportData();

    const blob = new Blob(
      [JSON.stringify(report, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "geyser-safety-report.json";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Save report summary to Firestore
  const saveReport = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const reportData = createReportData();

      await addDoc(
        collection(db, "users", user.uid, "reports"),
        {
          userId: user.uid,
          reportName: `Geyser Report - ${new Date().toLocaleDateString()}`,
          generatedAt: reportData.generatedAt,
          dataSource: reportData.dataSource,
          summary: reportData.summary,
          geysers: reportData.geysers,
          createdAt: serverTimestamp()
        }
      );

      setSuccess("Report saved successfully to Firebase.");

    } catch (err) {
      console.error(err);
      setError("Unable to save report. Check Firebase rules.");
    } finally {
      setSaving(false);
    }
  };

  // Delete saved report
  const removeReport = async id => {
    if (!window.confirm("Delete this saved report?")) return;

    try {
      await deleteDoc(
        doc(db, "users", user.uid, "reports", id)
      );

      setSuccess("Saved report deleted successfully.");
      setError("");

    } catch (err) {
      console.error(err);
      setError("Unable to delete saved report.");
    }
  };

  const cardStyle = {
    backgroundColor: COLORS.white,
    border: `1px solid ${COLORS.border}`,
    borderRadius: "14px",
    boxShadow: "none"
  };

  const summary = [
    {
      label: "REGISTERED GEYSERS",
      value: geysers.length,
      icon: <Droplets size={21} />
    },
    {
      label: "CONNECTED",
      value: connected,
      icon: <Wifi size={21} />
    },
    {
      label: "OFFLINE",
      value: offline,
      icon: <WifiOff size={21} />
    },
    {
      label: "SAFETY WARNINGS",
      value: warnings,
      icon: <AlertTriangle size={21} />
    },
    {
      label: "MONITORING RECORDS",
      value: totalReadings,
      icon: <Activity size={21} />
    },
    {
      label: "MAINTENANCE RECORDS",
      value: maintenance.length,
      icon: <CalendarDays size={21} />
    }
  ];

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: COLORS.background
        }}
      >
        <CircularProgress sx={{ color: COLORS.primary }} />
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ p: 3, backgroundColor: COLORS.background }}>
        <Alert severity="warning">
          Please log in to access reports.
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: COLORS.background,
        p: { xs: 2, md: 4 },
        color: COLORS.text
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
          <Typography
            sx={{
              fontSize: { xs: 27, md: 32 },
              fontWeight: 800,
              letterSpacing: "-0.8px",
              color: COLORS.text
            }}
          >
            Reports
          </Typography>

          <Typography sx={{ color: COLORS.muted, mt: 0.5 }}>
            Overview of your geyser devices and saved records.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<ArrowLeft size={17} />}
          onClick={() => navigate("/user/dashboard")}
          sx={{
            color: COLORS.primary,
            borderColor: COLORS.primary,
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600
          }}
        >
          Back to Dashboard
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {/* SUMMARY CARDS */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)"
          },
          gap: 2,
          mb: 3
        }}
      >
        {summary.map(item => (
          <Paper key={item.label} sx={{ ...cardStyle, p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: 10,
                    letterSpacing: "1px",
                    fontWeight: 750,
                    color: COLORS.muted,
                    mb: 1
                  }}
                >
                  {item.label}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 29,
                    fontWeight: 800,
                    color: COLORS.text
                  }}
                >
                  {item.value}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 1.4,
                  borderRadius: "10px",
                  backgroundColor: "#EBF1EE",
                  color: COLORS.primary
                }}
              >
                {item.icon}
              </Box>
            </Stack>
          </Paper>
        ))}
      </Box>

      {/* DEVICE REPORT */}

      <Paper sx={{ ...cardStyle, p: { xs: 2, md: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={2}
        >
          <Box>
            <Typography variant="h6" fontWeight={750}>
              Device Report
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Current registered geyser information.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button
              variant="outlined"
              startIcon={<Save size={16} />}
              onClick={saveReport}
              disabled={saving}
              sx={{
                color: COLORS.primary,
                borderColor: COLORS.primary,
                borderRadius: "8px",
                textTransform: "none"
              }}
            >
              {saving ? "Saving..." : "Save Report"}
            </Button>

            <Button
              variant="contained"
              startIcon={<Download size={16} />}
              onClick={downloadReport}
              sx={{
                backgroundColor: COLORS.primary,
                borderRadius: "8px",
                textTransform: "none",
                boxShadow: "none",
                "&:hover": {
                  backgroundColor: "#31583A",
                  boxShadow: "none"
                }
              }}
            >
              Download JSON
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ borderColor: COLORS.border, mb: 1 }} />

        {geysers.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Droplets size={34} color={COLORS.muted} />

            <Typography fontWeight={650} mt={1}>
              No registered geysers
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Add a geyser to generate its report.
            </Typography>
          </Box>
        ) : (
          geysers.map((g, index) => (
            <Box key={g.id}>
              <Box sx={{ py: 2 }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1}
                >
                  <Box>
                    <Typography fontWeight={750} fontSize={16}>
                      {g.name || "Unnamed Geyser"}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      {g.brand || "Brand not specified"} |
                      {" "}{g.model || "Model not specified"} |
                      {" "}{g.room || "Room not specified"}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Monitoring records:{" "}
                      {(readings[g.id] || []).length}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1}>
                    <Chip
                      size="small"
                      label={g.status || "Unknown"}
                      sx={{
                        backgroundColor:
                          g.status === "Connected"
                            ? COLORS.emerald
                            : "#747A75",
                        color: "#FFFFFF",
                        fontWeight: 650
                      }}
                    />

                    <Chip
                      size="small"
                      label={g.safety || "Unknown"}
                      sx={{
                        backgroundColor:
                          g.safety === "Warning"
                            ? "#A66B20"
                            : "#EBF1EE",
                        color:
                          g.safety === "Warning"
                            ? "#FFFFFF"
                            : COLORS.primary
                      }}
                    />
                  </Stack>
                </Stack>
              </Box>

              {index !== geysers.length - 1 && (
                <Divider sx={{ borderColor: COLORS.border }} />
              )}
            </Box>
          ))
        )}
      </Paper>

      {/* MAINTENANCE SUMMARY */}

      <Paper sx={{ ...cardStyle, p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight={750} mb={2}>
          Maintenance Overview
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={3}
        >
          <Box flex={1}>
            <Typography color="text.secondary" variant="body2">
              Total maintenance records
            </Typography>

            <Typography fontSize={27} fontWeight={800}>
              {maintenance.length}
            </Typography>
          </Box>

          <Box flex={1}>
            <Typography color="text.secondary" variant="body2">
              Completed services
            </Typography>

            <Typography fontSize={27} fontWeight={800}>
              {completedMaintenance}
            </Typography>
          </Box>

          <Box flex={1}>
            <Typography color="text.secondary" variant="body2">
              Saved safety alerts
            </Typography>

            <Typography fontSize={27} fontWeight={800}>
              {alerts.length}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* SAVED REPORT HISTORY */}

      <Paper sx={{ ...cardStyle, p: { xs: 2, md: 3 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Box>
            <Typography variant="h6" fontWeight={750}>
              Saved Reports
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Reports saved in your Firebase database.
            </Typography>
          </Box>

          <Chip
            label={`${reports.length} Reports`}
            sx={{
              backgroundColor: "#EBF1EE",
              color: COLORS.primary,
              fontWeight: 700
            }}
          />
        </Stack>

        <Divider sx={{ borderColor: COLORS.border, mb: 1 }} />

        {reports.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <FileText size={34} color={COLORS.muted} />

            <Typography fontWeight={650} mt={1}>
              No saved reports yet
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Click Save Report to store your first report.
            </Typography>
          </Box>
        ) : (
          reports.map((report, index) => (
            <Box key={report.id}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={2}
                sx={{ py: 2 }}
              >
                <Box>
                  <Typography fontWeight={700}>
                    {report.reportName || "Geyser Report"}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {report.generatedAt
                      ? new Date(report.generatedAt).toLocaleString()
                      : "Date unavailable"}
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    {report.summary?.totalGeysers || 0} geysers ·{" "}
                    {report.summary?.totalReadings || 0} readings
                  </Typography>
                </Box>

                <IconButton
                  onClick={() => removeReport(report.id)}
                  sx={{
                    color: "#B23A35",
                    backgroundColor: "#FBEDEC",
                    borderRadius: "9px"
                  }}
                >
                  <Trash2 size={17} />
                </IconButton>
              </Stack>

              {index !== reports.length - 1 && (
                <Divider sx={{ borderColor: COLORS.border }} />
              )}
            </Box>
          ))
        )}
      </Paper>

      {/* INFORMATION BANNER */}

      <Box
        sx={{
          mt: 3,
          p: 2.2,
          backgroundColor: COLORS.beige,
          border: "1px solid #E9E0CE",
          borderRadius: "12px"
        }}
      >
        <Typography fontWeight={700} color={COLORS.primary} fontSize={13}>
          Report Information
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: "#6E685B", mt: 0.5 }}
        >
          Reports are generated from records stored in Firebase.
          Simulated monitoring readings are identified as simulated data.
          These reports are for application records and do not certify
          the physical safety of a geyser.
        </Typography>
      </Box>
    </Box>
  );
}