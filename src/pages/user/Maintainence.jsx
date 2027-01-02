import React, { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  MenuItem,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Grid
} from "@mui/material";

import {
  Trash2,
  Plus,
  Pencil,
  ArrowLeft,
  Wrench,
  CalendarDays,
  ClipboardCheck,
  Clock
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { auth, db } from "../../firebase/firebase";

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  updateDoc,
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

export default function Maintenance() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [geysers, setGeysers] = useState([]);
  const [records, setRecords] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    geyserId: "",
    maintenanceType: "General Service",
    date: "",
    nextService: "",
    status: "Scheduled",
    priority: "Medium",
    notes: ""
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);

      if (!currentUser) {
        setGeysers([]);
        setRecords([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    setError("");

    const geysersRef = collection(
      db, "users", user.uid, "geysers"
    );

    const maintenanceRef = collection(
      db, "users", user.uid, "maintenance"
    );

    const unsubscribeGeysers = onSnapshot(
      geysersRef,
      snapshot => {
        setGeysers(
          snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
          }))
        );
        setLoading(false);
      },
      err => {
        console.error(err);
        setError("Unable to load geysers.");
        setLoading(false);
      }
    );

    const unsubscribeRecords = onSnapshot(
      maintenanceRef,
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }));

        data.sort(
          (a, b) =>
            (b.createdAt?.seconds || 0) -
            (a.createdAt?.seconds || 0)
        );

        setRecords(data);
      },
      err => {
        console.error(err);
        setError("Unable to load maintenance records.");
      }
    );

    return () => {
      unsubscribeGeysers();
      unsubscribeRecords();
    };
  }, [user]);

  const update = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const addRecord = async e => {
    e.preventDefault();

    if (!form.geyserId || !form.date) {
      setError("Select a geyser and service date.");
      return;
    }

    if (form.nextService && form.nextService < form.date) {
      setError("Next service date cannot be earlier than service date.");
      return;
    }

    const selectedGeyser = geysers.find(
      g => g.id === form.geyserId
    );

    if (!selectedGeyser) {
      setError("Selected geyser not found.");
      return;
    }

    const maintenanceData = {
      userId: user.uid,
      geyserId: selectedGeyser.id,
      deviceName: selectedGeyser.name || "Unnamed Geyser",
      maintenanceType: form.maintenanceType,
      serviceDate: form.date,
      nextServiceDate: form.nextService,
      status: form.status,
      priority: form.priority,
      notes: form.notes,
      updatedAt: serverTimestamp()
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateDoc(
          doc(db, "users", user.uid, "maintenance", editingId),
          maintenanceData
        );

        setSuccess("Maintenance record updated successfully.");
      } else {
        await addDoc(
          collection(db, "users", user.uid, "maintenance"),
          {
            ...maintenanceData,
            createdAt: serverTimestamp()
          }
        );

        setSuccess("Maintenance record added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);

    } catch (err) {
      console.error(err);
      setError("Unable to save maintenance record. Check Firebase rules.");
    } finally {
      setSaving(false);
    }
  };

  const editRecord = record => {
    setEditingId(record.id);

    setForm({
      geyserId: record.geyserId || "",
      maintenanceType: record.maintenanceType || "General Service",
      date: record.serviceDate || "",
      nextService: record.nextServiceDate || "",
      status: record.status || "Scheduled",
      priority: record.priority || "Medium",
      notes: record.notes || ""
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async id => {
    if (!window.confirm("Delete this maintenance record?")) return;

    try {
      await deleteDoc(
        doc(db, "users", user.uid, "maintenance", id)
      );

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      setSuccess("Maintenance record deleted successfully.");
      setError("");

    } catch (err) {
      console.error(err);
      setError("Unable to delete maintenance record.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const getStatusColor = status => {
    switch (status) {
      case "Completed":
        return {
          background: "#2E8540",
          color: "#FFFFFF"
        };
      case "In Progress":
        return {
          background: "#326B80",
          color: "#FFFFFF"
        };
      case "Cancelled":
        return {
          background: "#737A75",
          color: "#FFFFFF"
        };
      default:
        return {
          background: "#A66B20",
          color: "#FFFFFF"
        };
    }
  };

  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "9px",
      backgroundColor: "#FFFFFF",
      "& fieldset": {
        borderColor: COLORS.border
      },
      "&:hover fieldset": {
        borderColor: COLORS.primary
      },
      "&.Mui-focused fieldset": {
        borderColor: COLORS.primary
      }
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: COLORS.primary
    }
  };

  const cardStyle = {
    backgroundColor: COLORS.white,
    border: `1px solid ${COLORS.border}`,
    borderRadius: "14px",
    boxShadow: "none"
  };

  const completedCount = records.filter(
    r => r.status === "Completed"
  ).length;

  const upcomingCount = records.filter(
    r => r.status === "Scheduled"
  ).length;

  const inProgressCount = records.filter(
    r => r.status === "In Progress"
  ).length;

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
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
          Please log in to access maintenance.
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
      {/* PAGE HEADER */}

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
              color: COLORS.text,
              letterSpacing: "-0.8px"
            }}
          >
            Maintenance
          </Typography>

          <Typography sx={{ color: COLORS.muted, mt: 0.5 }}>
            Manage your geyser service and maintenance records.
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
            fontWeight: 600,
            px: 2.2,
            "&:hover": {
              backgroundColor: "#EBF1EE",
              borderColor: COLORS.primary
            }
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

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          {
            title: "TOTAL RECORDS",
            value: records.length,
            icon: <ClipboardCheck size={21} />,
          },
          {
            title: "SCHEDULED",
            value: upcomingCount,
            icon: <CalendarDays size={21} />,
          },
          {
            title: "COMPLETED",
            value: completedCount,
            icon: <Wrench size={21} />,
          },
          {
            title: "IN PROGRESS",
            value: inProgressCount,
            icon: <Clock size={21} />,
          }
        ].map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper sx={{ ...cardStyle, p: 2.5 }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "1px",
                      color: COLORS.muted,
                      mb: 1
                    }}
                  >
                    {item.title}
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
                    backgroundColor: "#EBF1EE",
                    color: COLORS.primary,
                    p: 1.4,
                    borderRadius: "10px"
                  }}
                >
                  {item.icon}
                </Box>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* ADD / EDIT SERVICE FORM */}

      <Paper sx={{ ...cardStyle, p: { xs: 2, md: 3 }, mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              backgroundColor: "#EBF1EE",
              color: COLORS.primary,
              p: 1.2,
              borderRadius: "10px"
            }}
          >
            {editingId ? <Pencil size={21} /> : <Plus size={21} />}
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={750}>
              {editingId ? "Edit Service Record" : "Add Service Record"}
            </Typography>

            <Typography variant="body2" sx={{ color: COLORS.muted }}>
              Enter your geyser maintenance details below.
            </Typography>
          </Box>
        </Stack>

        {geysers.length === 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Please add a geyser in My Geysers before scheduling maintenance.
          </Alert>
        )}

        <Box component="form" onSubmit={addRecord}>
          <Grid container spacing={2.2}>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Select Geyser"
                name="geyserId"
                value={form.geyserId}
                onChange={update}
                required
                sx={inputStyle}
              >
                {geysers.map(g => (
                  <MenuItem key={g.id} value={g.id}>
                    {g.name || "Unnamed Geyser"}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Maintenance Type"
                name="maintenanceType"
                value={form.maintenanceType}
                onChange={update}
                sx={inputStyle}
              >
                <MenuItem value="General Service">General Service</MenuItem>
                <MenuItem value="Cleaning">Cleaning</MenuItem>
                <MenuItem value="Inspection">Inspection</MenuItem>
                <MenuItem value="Repair">Repair</MenuItem>
                <MenuItem value="Part Replacement">Part Replacement</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Service Date"
                name="date"
                value={form.date}
                onChange={update}
                InputLabelProps={{ shrink: true }}
                required
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Next Service Date"
                name="nextService"
                value={form.nextService}
                onChange={update}
                InputLabelProps={{ shrink: true }}
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={form.status}
                onChange={update}
                sx={inputStyle}
              >
                <MenuItem value="Scheduled">Scheduled</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Priority"
                name="priority"
                value={form.priority}
                onChange={update}
                sx={inputStyle}
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Service Notes"
                name="notes"
                value={form.notes}
                onChange={update}
                placeholder="Enter maintenance details..."
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12}>
              <Stack direction="row" spacing={1.5} flexWrap="wrap">
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    editingId ? <Pencil size={17} /> : <Plus size={17} />
                  }
                  disabled={saving || geysers.length === 0}
                  sx={{
                    backgroundColor: COLORS.primary,
                    color: "#FFFFFF",
                    borderRadius: "8px",
                    px: 2.5,
                    py: 1.2,
                    textTransform: "none",
                    fontWeight: 650,
                    boxShadow: "none",
                    "&:hover": {
                      backgroundColor: "#31583A",
                      boxShadow: "none"
                    }
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Record"
                    : "Add Service Record"}
                </Button>

                {editingId && (
                  <Button
                    variant="outlined"
                    onClick={cancelEdit}
                    sx={{
                      color: COLORS.primary,
                      borderColor: COLORS.border,
                      borderRadius: "8px",
                      textTransform: "none"
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* SERVICE RECORDS */}

      <Paper sx={{ ...cardStyle, p: { xs: 2, md: 3 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1}
          mb={2.5}
        >
          <Box>
            <Typography variant="h6" fontWeight={750}>
              Service Records
            </Typography>

            <Typography variant="body2" sx={{ color: COLORS.muted }}>
              View and manage your maintenance history.
            </Typography>
          </Box>

          <Chip
            label={`${records.length} Records`}
            sx={{
              backgroundColor: "#EBF1EE",
              color: COLORS.primary,
              fontWeight: 700,
              borderRadius: "20px"
            }}
          />
        </Stack>

        <Divider sx={{ borderColor: COLORS.border, mb: 1 }} />

        {records.length === 0 ? (
          <Box sx={{ py: 5, textAlign: "center" }}>
            <Wrench size={35} color={COLORS.muted} />

            <Typography fontWeight={650} mt={1} color={COLORS.text}>
              No maintenance records yet
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Add your first service record using the form above.
            </Typography>
          </Box>
        ) : (
          <Stack>
            {records.map((r, index) => (
              <Box key={r.id}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={2}
                  sx={{ py: 2.5 }}
                >
                  <Box flex={1}>
                    <Typography
                      fontSize={16}
                      fontWeight={750}
                      color={COLORS.text}
                    >
                      {r.deviceName || "Unknown Geyser"}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ color: COLORS.muted, mt: 0.4 }}
                    >
                      {r.maintenanceType}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={1}
                      flexWrap="wrap"
                      sx={{ mt: 1.3, gap: 0.5 }}
                    >
                      <Chip
                        size="small"
                        label={r.status}
                        sx={{
                          ...getStatusColor(r.status),
                          fontWeight: 650,
                          borderRadius: "9999px"
                        }}
                      />

                      <Chip
                        size="small"
                        label={`${r.priority} Priority`}
                        variant="outlined"
                        sx={{
                          color: COLORS.muted,
                          borderColor: COLORS.border,
                          borderRadius: "9999px"
                        }}
                      />
                    </Stack>

                    <Grid container spacing={2} sx={{ mt: 0.8 }}>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          variant="caption"
                          sx={{ color: COLORS.muted }}
                        >
                          SERVICE DATE
                        </Typography>

                        <Typography fontWeight={600} fontSize={13}>
                          {r.serviceDate || "Not specified"}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography
                          variant="caption"
                          sx={{ color: COLORS.muted }}
                        >
                          NEXT SERVICE
                        </Typography>

                        <Typography fontWeight={600} fontSize={13}>
                          {r.nextServiceDate || "Not specified"}
                        </Typography>
                      </Grid>
                    </Grid>

                    {r.notes && (
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 1.3,
                          color: COLORS.muted
                        }}
                      >
                        Notes: {r.notes}
                      </Typography>
                    )}
                  </Box>

                  <Stack direction="row" spacing={0.5}>
                    <IconButton
                      onClick={() => editRecord(r)}
                      sx={{
                        color: COLORS.primary,
                        backgroundColor: "#EBF1EE",
                        borderRadius: "9px",
                        "&:hover": {
                          backgroundColor: "#DCE9E0"
                        }
                      }}
                    >
                      <Pencil size={17} />
                    </IconButton>

                    <IconButton
                      onClick={() => remove(r.id)}
                      sx={{
                        color: "#B23A35",
                        backgroundColor: "#FBEDEC",
                        borderRadius: "9px",
                        "&:hover": {
                          backgroundColor: "#F5DEDC"
                        }
                      }}
                    >
                      <Trash2 size={17} />
                    </IconButton>
                  </Stack>
                </Stack>

                {index !== records.length - 1 && (
                  <Divider sx={{ borderColor: COLORS.border }} />
                )}
              </Box>
            ))}
          </Stack>
        )}
      </Paper>

      {/* INFORMATION BANNER */}

      <Box
        sx={{
          mt: 3,
          p: 2.2,
          borderRadius: "12px",
          backgroundColor: COLORS.beige,
          border: "1px solid #E9E0CE"
        }}
      >
        <Typography
          fontWeight={700}
          fontSize={13}
          color={COLORS.primary}
        >
          Maintenance Reminder
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: "#6E685B", mt: 0.5 }}
        >
          Keep your geyser service records updated and follow the
          manufacturer's recommended maintenance schedule. These records
          are user-entered and do not replace professional inspection.
        </Typography>
      </Box>

    </Box>
  );
}