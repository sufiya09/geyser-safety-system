import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  TextField,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Stack
} from "@mui/material";

import {
  Droplets,
  Plus,
  Pencil,
  Trash2,
  Thermometer,
  Gauge,
  Wifi,
  WifiOff
} from "lucide-react";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase/firebase";

const COLORS = {
  green: "#263F39",
  sage: "#527C70",
  gold: "#C49A52",
  ink: "#263A32",
  muted: "#78867D",
  ivory: "#F3F0E6"
};

const emptyForm = {
  name: "",
  brand: "",
  model: "",
  room: "",
  temperature: "",
  pressure: "",
  water: "",
  status: "Connected"
};

export default function MyGeysers() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [geysers, setGeysers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check logged-in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);

      if (!currentUser) {
        setGeysers([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Get geysers from Firestore
  useEffect(() => {
    if (!user) return;

    setLoading(true);

    const geyserRef = collection(
      db,
      "users",
      user.uid,
      "geysers"
    );

    const unsubscribe = onSnapshot(
      geyserRef,
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }));

        setGeysers(data);
        setLoading(false);
      },
      err => {
        console.error("Firestore error:", err);
        setError("Unable to load geysers. Check your database rules.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  };

  const openEditForm = geyser => {
    setEditingId(geyser.id);

    setForm({
      name: geyser.name || "",
      brand: geyser.brand || "",
      model: geyser.model || "",
      room: geyser.room || "",
      temperature: geyser.temperature ?? "",
      pressure: geyser.pressure ?? "",
      water: geyser.water ?? "",
      status: geyser.status || "Connected"
    });

    setError("");
    setOpen(true);
  };

  const handleChange = event => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or update geyser
  const handleSave = async () => {
    if (!user) {
      setError("Please log in first.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.model.trim() ||
      !form.room.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const temperature = Number(form.temperature || 0);
    const pressure = Number(form.pressure || 0);
    const water = Number(form.water || 0);

    if (
      !Number.isFinite(temperature) ||
      !Number.isFinite(pressure) ||
      !Number.isFinite(water) ||
      temperature < 0 ||
      temperature > 100 ||
      pressure < 0 ||
      water < 0 ||
      water > 100
    ) {
      setError("Enter valid temperature, pressure and water values.");
      return;
    }

    const geyserData = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      room: form.room.trim(),
      temperature,
      pressure,
      water,
      status: form.status,
      updatedAt: serverTimestamp()
    };

    try {
      setError("");

      const geyserRef = collection(
        db,
        "users",
        user.uid,
        "geysers"
      );

      if (editingId) {
        await updateDoc(
          doc(db, "users", user.uid, "geysers", editingId),
          geyserData
        );

        setSuccess("Geyser updated successfully!");
      } else {
        await addDoc(geyserRef, {
          ...geyserData,
          createdAt: serverTimestamp()
        });

        setSuccess("Geyser registered successfully!");
      }

      setOpen(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setError("Unable to save geyser. Check Firestore permissions.");
    }
  };

  // Delete geyser
  const handleDelete = async id => {
    if (!user) return;

    if (!window.confirm("Are you sure you want to delete this geyser?")) {
      return;
    }

    try {
      await deleteDoc(
        doc(db, "users", user.uid, "geysers", id)
      );

      setSuccess("Geyser deleted successfully!");
    } catch (err) {
      console.error(err);
      setError("Unable to delete geyser.");
    }
  };

  if (!user) {
    return (
      <Box p={4}>
        <Alert severity="warning">
          Please log in to view your geysers.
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
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={4}
      >
        <Box>
          <Typography
            fontSize={26}
            fontWeight={800}
            color={COLORS.ink}
          >
            My Geysers
          </Typography>

          <Typography fontSize={13} color={COLORS.muted}>
            Manage and monitor your registered geyser devices.
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          flexWrap="wrap"
          useFlexGap
        >
          {/* Back to Dashboard Button */}
          <Button
            variant="outlined"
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
            ← Back to Dashboard
          </Button>

          {/* Add Geyser Button */}
          <Button
            variant="contained"
            startIcon={<Plus size={17} />}
            onClick={openAddForm}
            sx={{
              bgcolor: COLORS.green,
              textTransform: "none",
              borderRadius: 2,
              "&:hover": { bgcolor: COLORS.sage }
            }}
          >
            Add Geyser
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
        >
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

      {/* Total geysers */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: "1px solid #E5E9E2"
        }}
      >
        <Typography color={COLORS.muted} fontSize={12}>
          TOTAL REGISTERED GEYSERS
        </Typography>

        <Typography
          fontSize={30}
          fontWeight={800}
          color={COLORS.green}
        >
          {geysers.length}
        </Typography>
      </Paper>

      {/* Geyser list */}
      {loading ? (
        <Box textAlign="center" py={5}>
          <CircularProgress />
          <Typography mt={2}>Loading geysers...</Typography>
        </Box>
      ) : geysers.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 3
          }}
        >
          <Droplets size={45} color={COLORS.sage} />

          <Typography fontWeight={700} mt={2}>
            No geysers registered yet
          </Typography>

          <Typography color="text.secondary" fontSize={13} mt={1}>
            Click Add Geyser to register your first device.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          {geysers.map(geyser => (
            <Grid item xs={12} sm={6} lg={4} key={geyser.id}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #E5E9E2",
                  height: "100%"
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                  >
                    <Droplets color={COLORS.sage} size={25} />

                    <Box>
                      <Typography fontWeight={750} fontSize={14}>
                        {geyser.name}
                      </Typography>

                      <Typography fontSize={11} color="text.secondary">
                        {geyser.brand} · {geyser.model}
                      </Typography>
                    </Box>
                  </Stack>

                  <Chip
                    size="small"
                    label={geyser.status}
                    color={
                      geyser.status === "Connected"
                        ? "success"
                        : "default"
                    }
                  />
                </Stack>

                <Typography
                  fontSize={12}
                  color="text.secondary"
                  mt={2}
                >
                  Location: {geyser.room}
                </Typography>

                <Grid container spacing={1} mt={1}>
                  <Grid item xs={4}>
                    <Paper
                      sx={{ p: 1, bgcolor: "#F3F6F1" }}
                      elevation={0}
                    >
                      <Thermometer size={17} color={COLORS.sage} />

                      <Typography fontWeight={800} fontSize={14}>
                        {geyser.temperature ?? "--"}°C
                      </Typography>

                      <Typography fontSize={10}>
                        Temperature
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={4}>
                    <Paper
                      sx={{ p: 1, bgcolor: "#F3F6F1" }}
                      elevation={0}
                    >
                      <Gauge size={17} color={COLORS.sage} />

                      <Typography fontWeight={800} fontSize={14}>
                        {geyser.pressure ?? "--"}
                      </Typography>

                      <Typography fontSize={10}>
                        Pressure
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={4}>
                    <Paper
                      sx={{ p: 1, bgcolor: "#F3F6F1" }}
                      elevation={0}
                    >
                      <Droplets size={17} color={COLORS.sage} />

                      <Typography fontWeight={800} fontSize={14}>
                        {geyser.water ?? "--"}%
                      </Typography>

                      <Typography fontSize={10}>
                        Water
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mt={2}
                >
                  <Stack
                    direction="row"
                    spacing={0.7}
                    alignItems="center"
                  >
                    {geyser.status === "Connected"
                      ? <Wifi size={15} color="green" />
                      : <WifiOff size={15} color="gray" />}

                    <Typography fontSize={11} color="text.secondary">
                      {geyser.status}
                    </Typography>
                  </Stack>

                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => openEditForm(geyser)}
                    >
                      <Pencil size={17} />
                    </IconButton>

                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(geyser.id)}
                    >
                      <Trash2 size={17} />
                    </IconButton>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? "Edit Geyser" : "Register New Geyser"}
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={2} mt={0.2}>
            {[
              ["name", "Geyser Name"],
              ["brand", "Brand"],
              ["model", "Model"],
              ["room", "Location"],
              ["temperature", "Temperature (°C)"],
              ["pressure", "Pressure (bar)"],
              ["water", "Water Level (%)"]
            ].map(([name, label]) => (
              <Grid item xs={12} sm={6} key={name}>
                <TextField
                  fullWidth
                  size="small"
                  label={label}
                  name={name}
                  type={
                    ["temperature", "pressure", "water"].includes(name)
                      ? "number"
                      : "text"
                  }
                  value={form[name]}
                  onChange={handleChange}
                  inputProps={
                    ["temperature", "pressure", "water"].includes(name)
                      ? { min: 0 }
                      : {}
                  }
                />
              </Grid>
            ))}

            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                size="small"
                label="Connection Status"
                name="status"
                value={form.status}
                onChange={handleChange}
                SelectProps={{ native: true }}
              >
                <option value="Connected">Connected</option>
                <option value="Offline">Offline</option>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            sx={{
              bgcolor: COLORS.green,
              "&:hover": { bgcolor: COLORS.sage }
            }}
          >
            {editingId ? "Update Geyser" : "Save Geyser"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}