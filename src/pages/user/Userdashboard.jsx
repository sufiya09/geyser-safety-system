import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Avatar,
  IconButton,
  Divider,
  Stack,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  LayoutDashboard,
  Droplets,
  Bell,
  Settings,
  Wrench,
  Activity,
  Wifi,
  WifiOff,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Gauge,
  Menu,
  LogOut,
} from "lucide-react";

import { signOut, onAuthStateChanged } from "firebase/auth";

import {
  collection,
  onSnapshot,
  getDocs,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase/firebase";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

const green = "#263F39";
const sage = "#527C70";
const gold = "#C49A52";
const ink = "#263A32";
const muted = "#78867D";
const ivory = "#F3F0E6";

const navItems = [
  { label: "Overview", path: "/user/dashboard", icon: LayoutDashboard },
  { label: "My Geysers", path: "/user/geysers", icon: Droplets },
  { label: "Live Monitoring", path: "/user/monitoring", icon: Activity },
  { label: "Safety Alerts", path: "/user/alerts", icon: Bell },
  { label: "History", path: "/user/history", icon: Clock },
  { label: "Maintenance", path: "/user/maintenance", icon: Wrench },
  { label: "Reports", path: "/user/reports", icon: Gauge },
  { label: "Settings", path: "/user/settings", icon: Settings },
];

// METRIC CARD
function Metric({ icon: Icon, label, value, detail }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.2,
        borderRadius: "22px",
        border: "1px solid #E5E9E2",
        bgcolor: "#FFFFFF",
        height: "100%",
      }}
    >
      <Avatar
        sx={{
          bgcolor: "#EAF0E9",
          color: sage,
          width: 42,
          height: 42,
        }}
      >
        <Icon size={20} />
      </Avatar>

      <Typography fontSize={27} fontWeight={800} color={ink} mt={2}>
        {value}
      </Typography>

      <Typography fontSize={13} fontWeight={700} color={ink}>
        {label}
      </Typography>

      <Typography fontSize={11} color={muted} mt={0.5}>
        {detail}
      </Typography>
    </Paper>
  );
}

// SECTION HEADING
function SectionTitle({ title, subtitle, action }) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      gap={2}
      mb={3}
      flexWrap="wrap"
    >
      <Box>
        <Typography fontSize={24} fontWeight={800} color={ink}>
          {title}
        </Typography>

        <Typography fontSize={13} color={muted} mt={0.5}>
          {subtitle}
        </Typography>
      </Box>

      {action}
    </Box>
  );
}

// GEYSER CARD
function GeyserCard({ geyser }) {
  const status = geyser.status || "Unknown";
  const safety = geyser.safety || "Not assessed";

  const safetyColor =
    safety === "Safe"
      ? "success"
      : safety === "Warning"
      ? "warning"
      : "default";

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: "22px",
        border: "1px solid #E5E9E2",
        bgcolor: "#FFFFFF",
        height: "100%",
      }}
    >
      <Box display="flex" justifyContent="space-between" gap={1}>
        <Box display="flex" gap={1.5} alignItems="center">
          <Avatar sx={{ bgcolor: "#E7EEE7", color: green }}>
            <Droplets size={22} />
          </Avatar>

          <Box>
            <Typography fontWeight={750} color={ink} fontSize={14}>
              {geyser.name || "Unnamed Geyser"}
            </Typography>

            <Typography fontSize={11} color={muted}>
              {geyser.brand || "Brand not specified"} · {geyser.model || ""}
            </Typography>
          </Box>
        </Box>

        <Chip
          size="small"
          color={safetyColor}
          label={safety}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Typography fontSize={11} color={muted}>
        DEVICE ID
      </Typography>

      <Typography fontWeight={700} color={ink}>
        {geyser.id}
      </Typography>

      <Typography fontSize={11} color={muted} mt={1}>
        LOCATION
      </Typography>

      <Typography fontWeight={700} color={ink}>
        {geyser.room || "Not specified"}
      </Typography>

      <Box
        display="grid"
        gridTemplateColumns="repeat(3, minmax(0, 1fr))"
        gap={1}
        mt={2}
      >
        <Box sx={{ bgcolor: "#F3F6F1", p: 1, borderRadius: "14px" }}>
          <Typography fontSize={13} fontWeight={800} color={ink}>
            {geyser.temperature ?? "--"}°C
          </Typography>

          <Typography fontSize={9} color={muted}>
            Temperature
          </Typography>
        </Box>

        <Box sx={{ bgcolor: "#F3F6F1", p: 1, borderRadius: "14px" }}>
          <Typography fontSize={13} fontWeight={800} color={ink}>
            {geyser.pressure ?? "--"} bar
          </Typography>

          <Typography fontSize={9} color={muted}>
            Pressure
          </Typography>
        </Box>

        <Box sx={{ bgcolor: "#F3F6F1", p: 1, borderRadius: "14px" }}>
          <Typography fontSize={13} fontWeight={800} color={ink}>
            {geyser.water ?? "--"}%
          </Typography>

          <Typography fontSize={9} color={muted}>
            Water level
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box display="flex" alignItems="center" gap={0.7} flexWrap="wrap">
        {status === "Connected" ? (
          <Wifi size={16} color={sage} />
        ) : (
          <WifiOff size={16} color={gold} />
        )}

        <Typography fontSize={12} color={muted}>
          {status}
        </Typography>

        {geyser.dataSource === "SIMULATED" && (
          <Chip
            size="small"
            label="SIMULATED DATA"
            color="info"
            sx={{ ml: 1, fontSize: 9 }}
          />
        )}
      </Box>

      <Typography fontSize={10} color={muted} mt={1}>
        Last updated: {geyser.updatedAt?.toDate
          ? geyser.updatedAt.toDate().toLocaleTimeString()
          : "Waiting for update"}
      </Typography>
    </Paper>
  );
}

// USER DASHBOARD
export default function UserDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [geysers, setGeysers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentNav =
    navItems.find((item) => item.path === location.pathname) ||
    navItems[0];

  const activeNav = currentNav.label;

  // FIREBASE AUTHENTICATION
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);

        if (!currentUser) {
          setGeysers([]);
          setLoading(false);
          navigate("/", { replace: true });
        }
      }
    );

    return () => unsubscribe();
  }, [navigate]);

  // FETCH GEYSERS FROM FIREBASE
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
          ...item.data(),
        }));

        setGeysers(data);
        setLoading(false);
      },
      (err) => {
        console.error("Dashboard Firestore error:", err);

        setError(
          "Unable to load your geysers. Please check your Firestore database permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // SIMULATED LIVE MONITORING
  useEffect(() => {
    if (!user) return;

    const updateReadings = async () => {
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

        console.log("Simulated geyser readings updated");
      } catch (error) {
        console.error("Simulation error:", error);
      }
    };

    // INITIAL UPDATE
    updateReadings();

    // UPDATE EVERY 5 SECONDS
    const interval = setInterval(updateReadings, 5000);

    return () => clearInterval(interval);
  }, [user]);

  // LOGOUT
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to logout. Please try again.");
    }
  };

  // NAVIGATION
  const handleNavigation = (item) => {
    setMenuOpen(false);
    navigate(item.path);
  };

  // FIREBASE COUNTS
  const connected = geysers.filter(
    (g) => g.status === "Connected"
  ).length;

  const offline = geysers.filter(
    (g) => g.status === "Offline"
  ).length;

  const safeCount = geysers.filter(
    (g) => g.safety === "Safe"
  ).length;

  const warningCount = geysers.filter(
    (g) => g.safety === "Warning"
  ).length;

  // DASHBOARD OVERVIEW
  const renderOverview = () => (
    <>
      <Box
        sx={{
          background: "linear-gradient(120deg, #263F39, #527C70)",
          color: "white",
          p: { xs: 3, md: 4 },
          borderRadius: "30px",
          mb: 3,
        }}
      >
        <Chip
          label="PERSONAL MONITORING SPACE"
          variant="outlined"
          sx={{
            color: "#E8D8B2",
            borderColor: "#A7B5A5",
          }}
        />

        <Typography fontSize={34} fontWeight={850} mt={2}>
          Welcome back!
        </Typography>

        <Typography mt={1} maxWidth={600} fontSize={14}>
          Monitor your geysers, review sensor information and stay informed
          about your household's safety.
        </Typography>

        <Button
          onClick={() => navigate("/user/geysers")}
          sx={{
            mt: 3,
            bgcolor: "#17342D",
            color: "white",
            textTransform: "none",
            fontWeight: 750,
            px: 2.5,
            "&:hover": {
              bgcolor: "#102820",
            },
          }}
        >
          View my geysers <ArrowUpRight size={17} />
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box textAlign="center" py={5}>
          <CircularProgress sx={{ color: sage }} />

          <Typography color={muted} mt={2}>
            Loading your Firebase data...
          </Typography>
        </Box>
      ) : (
        <>
          {/* DASHBOARD METRICS */}
          <Box
            display="grid"
            gridTemplateColumns={{
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            }}
            gap={2}
            mb={4}
          >
            <Metric
              icon={Droplets}
              label="Registered geysers"
              value={geysers.length}
              detail="Total registered devices"
            />

            <Metric
              icon={Wifi}
              label="Connected devices"
              value={connected}
              detail="Devices marked connected"
            />

            <Metric
              icon={WifiOff}
              label="Offline devices"
              value={offline}
              detail="Devices marked offline"
            />

            <Metric
              icon={Bell}
              label="Warnings"
              value={warningCount}
              detail="Devices marked warning"
            />
          </Box>

          {/* GEYSER LIST */}
          <SectionTitle
            title="My Geysers"
            subtitle="Your registered household monitoring devices"
            action={
              <Button
                onClick={() => navigate("/user/geysers")}
                sx={{
                  color: green,
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                View all
              </Button>
            }
          />

          {geysers.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: 3,
                border: "1px solid #E5E9E2",
                mb: 4,
              }}
            >
              <Droplets size={38} color={sage} />

              <Typography fontWeight={700} mt={2} color={ink}>
                No geysers registered yet
              </Typography>

              <Typography color={muted} fontSize={13} mt={1}>
                Register a geyser to see its information here.
              </Typography>

              <Button
                variant="contained"
                onClick={() => navigate("/user/geysers")}
                sx={{
                  mt: 2,
                  bgcolor: green,
                  textTransform: "none",
                }}
              >
                Go to My Geysers
              </Button>
            </Paper>
          ) : (
            <Box
              display="grid"
              gridTemplateColumns={{
                xs: "1fr",
                md: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              }}
              gap={2}
              mb={4}
            >
              {geysers.slice(0, 3).map((geyser) => (
                <GeyserCard
                  key={geyser.id}
                  geyser={geyser}
                />
              ))}
            </Box>
          )}

          {/* HOUSEHOLD SUMMARY */}
          <Box
            display="grid"
            gridTemplateColumns={{
              xs: "1fr",
              md: "repeat(2, 1fr)",
            }}
            gap={2}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: "22px",
                border: "1px solid #E5E9E2",
              }}
            >
              <SectionTitle
                title="Device Summary"
                subtitle="Current registered device status"
              />

              <Stack spacing={2}>
                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={13} color={muted}>
                    Total geysers
                  </Typography>

                  <Typography fontWeight={800} color={ink}>
                    {geysers.length}
                  </Typography>
                </Box>

                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={13} color={muted}>
                    Connected
                  </Typography>

                  <Typography fontWeight={800} color="success.main">
                    {connected}
                  </Typography>
                </Box>

                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={13} color={muted}>
                    Offline
                  </Typography>

                  <Typography fontWeight={800} color="error.main">
                    {offline}
                  </Typography>
                </Box>

                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={13} color={muted}>
                    Safe status recorded
                  </Typography>

                  <Typography fontWeight={800} color={sage}>
                    {safeCount}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "22px",
                border: "1px solid #E5E9E2",
              }}
            >
              <ShieldCheck size={32} color={sage} />

              <Typography fontSize={19} fontWeight={800} color={ink} mt={2}>
                Household Safety
              </Typography>

              <Typography fontSize={32} fontWeight={850} color={green} mt={2}>
                {safeCount}/{geysers.length}
              </Typography>

              <Typography fontSize={11} color={muted}>
                DEVICES MARKED SAFE
              </Typography>

              <Typography fontSize={12} color={muted} mt={2}>
                {warningCount} warning device(s) and {offline} offline device(s).
                Check device status regularly.
              </Typography>

              <Button
                onClick={() => navigate("/user/alerts")}
                sx={{
                  mt: 2,
                  color: green,
                  textTransform: "none",
                }}
              >
                View safety alerts
              </Button>
            </Paper>
          </Box>
        </>
      )}
    </>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: ivory,
      }}
    >
      {/* SIDEBAR */}
      <Box
        sx={{
          width: { xs: menuOpen ? 260 : 0, md: 263 },
          bgcolor: green,
          color: "white",
          p: { xs: menuOpen ? 2.5 : 0, md: 2.5 },
          position: { xs: "fixed", md: "sticky" },
          top: 0,
          left: 0,
          height: "100vh",
          overflowY: "auto",
          zIndex: 1200,
          transition: "0.2s",
          display: {
            xs: menuOpen ? "flex" : "none",
            md: "flex",
          },
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={5} mt={1}>
          <Avatar
            sx={{
              bgcolor: "#E7EEE7",
              color: green,
              width: 43,
              height: 43,
            }}
          >
            <Droplets size={24} />
          </Avatar>

          <Box>
            <Typography fontWeight={900} letterSpacing={1.2}>
              GEYSERGUARD
            </Typography>

            <Typography fontSize={9} color="#C4D4C9">
              PERSONAL SAFETY PORTAL
            </Typography>
          </Box>
        </Box>

        <Typography
          fontSize={11}
          color="#B5C8BB"
          letterSpacing={1}
          mb={2}
        >
          PERSONAL WORKSPACE
        </Typography>

        <Stack spacing={0.8}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const selected = activeNav === item.label;

            return (
              <Button
                key={item.label}
                fullWidth
                startIcon={<Icon size={18} />}
                onClick={() => handleNavigation(item)}
                sx={{
                  justifyContent: "flex-start",
                  color: selected ? green : "#E1EAE3",
                  bgcolor: selected ? "#E7EEE1" : "transparent",
                  borderRadius: "13px",
                  py: 1.3,
                  px: 1.5,
                  textTransform: "none",
                  fontSize: 13,
                  fontWeight: selected ? 800 : 500,
                  "&:hover": {
                    bgcolor: selected ? "#E7EEE1" : "#36574B",
                  },
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Stack>

        <Paper
          elevation={0}
          sx={{
            mt: "auto",
            mb: 2,
            p: 2,
            bgcolor: "#36574B",
            color: "white",
            borderRadius: "20px",
          }}
        >
          <ShieldCheck size={22} color="#E8C98D" />

          <Typography fontWeight={750} fontSize={12} mt={1}>
            Safety comes first
          </Typography>

          <Typography fontSize={10} color="#D2DFD5" mt={0.5}>
            Keep your monitoring devices connected for timely updates.
          </Typography>
        </Paper>

        <Button
          fullWidth
          startIcon={<LogOut size={19} />}
          onClick={handleLogout}
          sx={{
            justifyContent: "flex-start",
            color: "#FF8585",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 0,
            py: 1.8,
            px: 1.5,
            textTransform: "none",
            fontSize: 14,
            fontWeight: 700,
            "&:hover": {
              bgcolor: "rgba(255,104,104,0.12)",
              color: "#FFAAAA",
            },
          }}
        >
          Logout
        </Button>
      </Box>

      {/* MAIN CONTENT */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          p: { xs: 2, md: 4 },
        }}
      >
        {/* HEADER */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton
              sx={{ display: { xs: "flex", md: "none" } }}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu />
            </IconButton>

            <Box>
              <Typography
                fontSize={{ xs: 23, md: 30 }}
                fontWeight={850}
                color={green}
              >
                My Dashboard
              </Typography>

              <Typography fontSize={12} color={muted}>
                Your household geyser monitoring overview
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              onClick={() => navigate("/user/alerts")}
              sx={{ bgcolor: "white" }}
            >
              <Bell size={19} />
            </IconButton>

            <Avatar
              sx={{
                bgcolor: sage,
                width: 38,
                height: 38,
              }}
            >
              {user?.displayName?.charAt(0)?.toUpperCase() || "U"}
            </Avatar>
          </Box>
        </Box>

        {/* DASHBOARD CONTENT */}
        {renderOverview()}
      </Box>
    </Box>
  );
}