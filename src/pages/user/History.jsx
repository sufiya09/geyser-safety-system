import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
  CircularProgress,
  Alert,
  Chip
} from "@mui/material";

import {
  Download,
  ArrowLeft,
  History as HistoryIcon,
  RefreshCw
} from "lucide-react";

import {
  collection,
  onSnapshot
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

// Convert Firebase timestamps into readable dates
const formatDate = timestamp => {
  if (!timestamp) return "—";

  try {
    let date;

    if (timestamp.toDate) {
      date = timestamp.toDate();
    } else {
      date = new Date(timestamp);
    }

    if (isNaN(date.getTime())) return "—";

    return date.toLocaleString();
  } catch {
    return "—";
  }
};

export default function History() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check logged-in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);

      if (!currentUser) {
        setHistory([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch and listen to geyser data from Firebase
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
      snapshot => {
        const records = snapshot.docs.map(item => {
          const data = item.data();

          return {
            id: item.id,
            date: formatDate(
              data.updatedAt || data.createdAt
            ),
            device: data.name || "Unknown Device",
            temperature: data.temperature ?? "—",
            pressure: data.pressure ?? "—",
            water: data.water ?? "—",
            status: data.status || "Unknown",
            dataSource: data.dataSource || "Database reading"
          };
        });

        // Most recently updated records first
        setHistory(records);
        setLoading(false);
      },
      err => {
        console.error("Firebase history error:", err);

        setError(
          "Unable to load monitoring history. Check your Firebase permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Export Firebase records to CSV
  const downloadCSV = () => {
    if (!history.length) {
      alert("No history records available.");
      return;
    }

    const headers = [
      "Date",
      "Device",
      "Temperature",
      "Pressure",
      "Water",
      "Status",
      "Data Source"
    ];

    const rows = history.map(item => [
      item.date,
      item.device,
      item.temperature,
      item.pressure,
      item.water,
      item.status,
      item.dataSource
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "geyser-monitoring-history.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  if (!user && !loading) {
    return (
      <Box p={4}>
        <Alert severity="warning">
          Please log in to view monitoring history.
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
            Monitoring History
          </Typography>

          <Typography fontSize={13} color={COLORS.muted}>
            Review geyser readings stored in Firebase.
          </Typography>
        </Box>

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

      {/* History Summary */}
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
          <HistoryIcon size={32} color={COLORS.sage} />

          <Box>
            <Typography fontSize={12} color={COLORS.muted}>
              REGISTERED DEVICE RECORDS
            </Typography>

            <Typography
              fontSize={30}
              fontWeight={800}
              color={COLORS.green}
            >
              {history.length}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* History Table */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2.5 },
          borderRadius: 3,
          border: "1px solid #E5E9E2",
          overflow: "hidden"
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={2}
        >
          <Typography
            variant="h6"
            fontWeight={750}
            color={COLORS.ink}
          >
            History Records
          </Typography>

          <Button
            variant="contained"
            onClick={downloadCSV}
            disabled={loading || history.length === 0}
            startIcon={<Download size={17} />}
            sx={{
              bgcolor: COLORS.green,
              textTransform: "none",
              borderRadius: 2,
              "&:hover": {
                bgcolor: COLORS.sage
              }
            }}
          >
            Export CSV
          </Button>
        </Stack>

        {loading ? (
          <Box textAlign="center" py={5}>
            <CircularProgress />

            <Typography mt={2}>
              Loading records from Firebase...
            </Typography>
          </Box>
        ) : (
          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 850 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F3F6F1" }}>
                  <TableCell><b>Date</b></TableCell>
                  <TableCell><b>Device</b></TableCell>
                  <TableCell><b>Temperature</b></TableCell>
                  <TableCell><b>Pressure</b></TableCell>
                  <TableCell><b>Water</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell><b>Data Source</b></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {history.map(item => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      {item.date}
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={650}>
                        {item.device}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {item.temperature === "—"
                        ? "—"
                        : `${item.temperature} °C`}
                    </TableCell>

                    <TableCell>
                      {item.pressure === "—"
                        ? "—"
                        : `${item.pressure} bar`}
                    </TableCell>

                    <TableCell>
                      {item.water === "—"
                        ? "—"
                        : `${item.water}%`}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={item.status}
                        color={
                          item.status === "Connected"
                            ? "success"
                            : "default"
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Typography fontSize={12}>
                        {item.dataSource}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}

                {history.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No monitoring records available in Firebase.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        )}
      </Paper>

      {/* Information */}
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
        <Typography fontSize={13} color="#765B25">
          This page currently displays the latest stored reading for
          each registered geyser. A separate Firebase readings
          collection is needed to maintain a complete historical
          timeline of every monitoring update.
        </Typography>
      </Paper>
    </Box>
  );
}