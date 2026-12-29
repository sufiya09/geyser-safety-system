
import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Avatar,
  IconButton,
  LinearProgress,
  Divider,
  Stack,
  Grid,
} from "@mui/material";

import {
  LayoutDashboard,
  Droplets,
  Thermometer,
  Gauge,
  Bell,
  Settings,
  Wrench,
  Activity,
  Wifi,
  WifiOff,
  ArrowUpRight,
  ChevronRight,
  Plus,
  Clock,
  ShieldCheck,
  Waves,
  Menu,
} from "lucide-react";

const geysers = [
  {
    id: "GG-1001",
    name: "Main Bathroom Geyser",
    brand: "AO Smith",
    model: "HSE-VAS-X",
    room: "Main Bathroom",
    temperature: 48,
    pressure: 2.1,
    water: 76,
    status: "Connected",
    safety: "Safe",
  },
  {
    id: "GG-1002",
    name: "Guest Room Geyser",
    brand: "Racold",
    model: "Eterno Pro",
    room: "Guest Bathroom",
    temperature: 55,
    pressure: 2.8,
    water: 62,
    status: "Connected",
    safety: "Warning",
  },
  {
    id: "GG-1003",
    name: "Kitchen Geyser",
    brand: "Havells",
    model: "Instanio",
    room: "Kitchen",
    temperature: 42,
    pressure: 1.9,
    water: 88,
    status: "Offline",
    safety: "Unknown",
  },
];

const alerts = [
  {
    title: "High temperature detected",
    device: "GG-1002 · Guest Room Geyser",
    time: "10 minutes ago",
    type: "warning",
  },
  {
    title: "Device connection lost",
    device: "GG-1003 · Kitchen Geyser",
    time: "25 minutes ago",
    type: "offline",
  },
  {
    title: "Routine monitoring completed",
    device: "GG-1001 · Main Bathroom Geyser",
    time: "1 hour ago",
    type: "safe",
  },
];

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Geysers", icon: Droplets },
  { label: "Live Monitoring", icon: Activity },
  { label: "Safety Alerts", icon: Bell },
  { label: "History", icon: Clock },
  { label: "Maintenance", icon: Wrench },
  { label: "Reports", icon: Gauge },
  { label: "Settings", icon: Settings },
];

const green = "#263F39";
const sage = "#527C70";
const gold = "#C49A52";
const ink = "#263A32";
const muted = "#78867D";
const ivory = "#F3F0E6";

function SectionTitle({ title, subtitle, action }) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      gap={2}
      mb={2}
    >
      <Box>
        <Typography fontSize={19} fontWeight={750} color={ink}>
          {title}
        </Typography>
        {subtitle && (
          <Typography fontSize={12} color={muted} mt={0.4}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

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
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box
          sx={{
            width: 39,
            height: 39,
            borderRadius: "14px",
            bgcolor: "#EAF0E9",
            display: "grid",
            placeItems: "center",
            color: sage,
          }}
        >
          <Icon size={19} />
        </Box>
        <ArrowUpRight size={17} color={muted} />
      </Box>

      <Typography fontSize={26} fontWeight={750} color={ink} mt={2}>
        {value}
      </Typography>
      <Typography fontSize={13} fontWeight={650} color={ink}>
        {label}
      </Typography>
      <Typography fontSize={11} color={muted} mt={0.5}>
        {detail}
      </Typography>
    </Paper>
  );
}

function GeyserCard({ geyser }) {
  const safe = geyser.safety === "Safe";
  const warning = geyser.safety === "Warning";
  const online = geyser.status === "Connected";

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: "24px",
        border: "1px solid #E4E9E2",
        bgcolor: "#FFFFFF",
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 12px 30px rgba(38,63,57,0.08)",
        },
      }}
    >
      <Box display="flex" justifyContent="space-between" gap={1}>
        <Box display="flex" gap={1.5} alignItems="center">
          <Avatar
            sx={{
              bgcolor: "#E7EEE7",
              color: green,
              width: 47,
              height: 47,
            }}
          >
            <Droplets size={23} />
          </Avatar>
          <Box>
            <Typography fontWeight={750} color={ink} fontSize={14}>
              {geyser.name}
            </Typography>
            <Typography fontSize={11} color={muted}>
              {geyser.brand} · {geyser.model}
            </Typography>
          </Box>
        </Box>

        <Chip
          size="small"
          label={geyser.safety}
          sx={{
            bgcolor: safe ? "#E5F1E8" : warning ? "#FFF0D9" : "#ECEDEA",
            color: safe ? "#36744D" : warning ? "#A56B19" : "#68736B",
            fontWeight: 700,
          }}
        />
      </Box>

      <Divider sx={{ my: 2, borderColor: "#EEF0EC" }} />

      <Box display="flex" justifyContent="space-between" mb={1.7}>
        <Box>
          <Typography fontSize={10} color={muted}>
            DEVICE ID
          </Typography>
          <Typography fontSize={12} fontWeight={700} color={ink}>
            {geyser.id}
          </Typography>
        </Box>
        <Box textAlign="right">
          <Typography fontSize={10} color={muted}>
            LOCATION
          </Typography>
          <Typography fontSize={12} fontWeight={650} color={ink}>
            {geyser.room}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={1.2}>
        {[
          { icon: Thermometer, label: "Temperature", value: `${geyser.temperature}°C` },
          { icon: Gauge, label: "Pressure", value: `${geyser.pressure} bar` },
          { icon: Waves, label: "Water level", value: `${geyser.water}%` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Grid item xs={4} key={item.label}>
              <Box
                sx={{
                  bgcolor: "#F5F7F3",
                  borderRadius: "13px",
                  p: 1,
                  minHeight: 76,
                }}
              >
                <Icon size={16} color={sage} />
                <Typography fontSize={13} fontWeight={750} color={ink} mt={0.5}>
                  {item.value}
                </Typography>
                <Typography fontSize={9} color={muted}>
                  {item.label}
                </Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>

      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mt={2}
      >
        <Box display="flex" alignItems="center" gap={0.7}>
          {online ? (
            <Wifi size={15} color="#47845C" />
          ) : (
            <WifiOff size={15} color="#B47B39" />
          )}
          <Typography fontSize={11} color={online ? "#47845C" : "#A56B19"}>
            {geyser.status}
          </Typography>
        </Box>
        <Button
          size="small"
          endIcon={<ChevronRight size={15} />}
          sx={{
            textTransform: "none",
            color: green,
            fontWeight: 700,
          }}
          onClick={() => alert(`Details for ${geyser.id} will be added later.`)}
        >
          View details
        </Button>
      </Box>
    </Paper>
  );
}

export default function UserDashboard() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const connected = geysers.filter(
    (geyser) => geyser.status === "Connected"
  ).length;

  const safeCount = geysers.filter(
    (geyser) => geyser.safety === "Safe"
  ).length;

  const warningCount = geysers.filter(
    (geyser) => geyser.safety === "Warning"
  ).length;

  const handleNavigation = (label) => {
    setActiveNav(label);
    setMenuOpen(false);

    if (label !== "Overview") {
      alert(`${label} page will be developed as a separate page.`);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: ivory,
        display: "flex",
        color: ink,
        fontFamily: "inherit",
      }}
    >
      {/* SIDEBAR */}

      <Box
        sx={{
          width: { xs: menuOpen ? 245 : 0, md: 245 },
          overflow: "hidden",
          flexShrink: 0,
          bgcolor: green,
          color: "#FFFFFF",
          position: { xs: "fixed", md: "sticky" },
          top: 0,
          left: 0,
          height: "100vh",
          zIndex: 10,
          transition: "width 0.25s",
          p: menuOpen ? 2.5 : { xs: 0, md: 2.5 },
        }}
      >
        <Box minWidth={195}>
          <Box mb={5} mt={1}>
            <Box display="flex" alignItems="center" gap={1.2}>
              <Box
                sx={{
                  width: 39,
                  height: 39,
                  borderRadius: "14px",
                  bgcolor: "#DCE5D9",
                  color: green,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Droplets size={23} />
              </Box>
              <Box>
                <Typography fontWeight={850} letterSpacing={1.5}>
                  GEYSERGUARD
                </Typography>
                <Typography fontSize={9} color="#B9CBBF">
                  PERSONAL SAFETY PORTAL
                </Typography>
              </Box>
            </Box>
          </Box>

          <Typography
            fontSize={10}
            letterSpacing={1.5}
            color="#AFC1B5"
            mb={1.5}
          >
            PERSONAL WORKSPACE
          </Typography>

          <Stack spacing={0.7}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const selected = activeNav === item.label;

              return (
                <Button
                  key={item.label}
                  fullWidth
                  startIcon={<Icon size={17} />}
                  onClick={() => handleNavigation(item.label)}
                  sx={{
                    justifyContent: "flex-start",
                    textTransform: "none",
                    color: selected ? green : "#D2DDD5",
                    bgcolor: selected ? "#E4EBDD" : "transparent",
                    borderRadius: "12px",
                    py: 1.1,
                    px: 1.5,
                    fontSize: 12,
                    fontWeight: selected ? 750 : 500,
                    "&:hover": {
                      bgcolor: selected ? "#E4EBDD" : "#36574B",
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Stack>

          <Box
            sx={{
              mt: 6,
              p: 2,
              bgcolor: "#36574B",
              borderRadius: "18px",
            }}
          >
            <ShieldCheck size={22} color="#E8C98D" />
            <Typography fontSize={12} fontWeight={700} mt={1}>
              Safety comes first
            </Typography>
            <Typography fontSize={10} color="#D0DDD3" mt={0.5}>
              Keep your monitoring devices connected for timely updates.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* MAIN CONTENT */}

      <Box flex={1} minWidth={0} p={{ xs: 2, md: 4 }}>
        {/* HEADER */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
          gap={2}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <IconButton
              onClick={() => setMenuOpen(!menuOpen)}
              sx={{ display: { xs: "flex", md: "none" } }}
            >
              <Menu />
            </IconButton>
            <Box>
              <Typography fontSize={{ xs: 21, md: 27 }} fontWeight={800} color={green}>
                My Dashboard
              </Typography>
              <Typography fontSize={12} color={muted}>
                Your household geyser monitoring overview
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5}>
            <IconButton
              sx={{
                bgcolor: "#FFFFFF",
                border: "1px solid #E5E9E2",
              }}
              onClick={() => handleNavigation("Safety Alerts")}
            >
              <Bell size={18} color={green} />
            </IconButton>
            <Avatar sx={{ bgcolor: "#DCE5D9", color: green, fontWeight: 800 }}>
              U
            </Avatar>
          </Box>
        </Box>

        {/* WELCOME HERO */}

        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "28px",
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            background:
              "linear-gradient(115deg, #263F39 0%, #36574B 65%, #527C70 100%)",
            color: "#FFFFFF",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: 220,
              height: 220,
              border: "1px solid rgba(232,201,141,0.25)",
              borderRadius: "50%",
              right: -55,
              top: -105,
            }}
          />
          <Box
            sx={{
              position: "absolute",
              width: 155,
              height: 155,
              border: "1px solid rgba(232,201,141,0.2)",
              borderRadius: "50%",
              right: 0,
              top: -70,
            }}
          />

          <Box position="relative" zIndex={1} maxWidth={560}>
            <Chip
              label="PERSONAL MONITORING SPACE"
              size="small"
              sx={{
                color: "#F2D9A9",
                border: "1px solid rgba(232,201,141,0.4)",
                bgcolor: "rgba(255,255,255,0.06)",
                fontSize: 9,
                letterSpacing: 1,
              }}
            />
            <Typography
              fontSize={{ xs: 23, md: 30 }}
              fontWeight={800}
              mt={2}
            >
              Welcome back!
            </Typography>
            <Typography
              fontSize={13}
              color="#D8E3DA"
              mt={1}
              lineHeight={1.8}
            >
              Monitor your geysers, review sensor information and stay informed
              about your household's safety.
            </Typography>

            <Button
              onClick={() => handleNavigation("My Geysers")}
              variant="contained"
              endIcon={<ArrowUpRight size={16} />}
              sx={{
                mt: 2.5,
                bgcolor: "#E8C98D",
                color: green,
                textTransform: "none",
                fontWeight: 750,
                borderRadius: "12px",
                "&:hover": { bgcolor: "#F0D9AE" },
              }}
            >
              View my geysers
            </Button>
          </Box>
        </Box>

        {/* METRICS */}

        <Grid container spacing={2} mb={4}>
          <Grid item xs={6} md={3}>
            <Metric
              icon={Droplets}
              label="Registered geysers"
              value={geysers.length}
              detail="Across your household"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <Metric
              icon={Wifi}
              label="Connected devices"
              value={connected}
              detail="Currently communicating"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <Metric
              icon={ShieldCheck}
              label="Safe devices"
              value={safeCount}
              detail="No current warnings"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <Metric
              icon={Bell}
              label="Warnings"
              value={warningCount}
              detail="Require your attention"
            />
          </Grid>
        </Grid>

        {/* GEYSER LIST */}

        <Box mb={4}>
          <SectionTitle
            title="My Geysers"
            subtitle="Your registered household monitoring devices"
            action={
              <Button
                startIcon={<Plus size={16} />}
                onClick={() => handleNavigation("My Geysers")}
                sx={{
                  color: green,
                  textTransform: "none",
                  fontWeight: 750,
                  whiteSpace: "nowrap",
                }}
              >
                Add geyser
              </Button>
            }
          />

          <Grid container spacing={2}>
            {geysers.map((geyser) => (
              <Grid item xs={12} md={6} lg={4} key={geyser.id}>
                <GeyserCard geyser={geyser} />
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ALERTS AND SAFETY STATUS */}

        <Grid container spacing={2.5} mb={4}>
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: "24px",
                p: 2.5,
                height: "100%",
                border: "1px solid #E5E9E2",
              }}
            >
              <SectionTitle
                title="Recent Safety Activity"
                subtitle="Latest updates from your monitoring devices"
                action={
                  <Button
                    size="small"
                    onClick={() => handleNavigation("Safety Alerts")}
                    sx={{ color: green, textTransform: "none" }}
                  >
                    View all
                  </Button>
                }
              />

              <Stack spacing={2}>
                {alerts.map((alert, index) => (
                  <Box
                    key={index}
                    display="flex"
                    gap={1.5}
                    alignItems="flex-start"
                  >
                    <Box
                      sx={{
                        width: 35,
                        height: 35,
                        borderRadius: "12px",
                        flexShrink: 0,
                        bgcolor:
                          alert.type === "warning"
                            ? "#FFF0D9"
                            : alert.type === "offline"
                            ? "#ECEDEA"
                            : "#E5F1E8",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      {alert.type === "warning" ? (
                        <Thermometer size={17} color="#A56B19" />
                      ) : alert.type === "offline" ? (
                        <WifiOff size={17} color="#78867D" />
                      ) : (
                        <ShieldCheck size={17} color="#47845C" />
                      )}
                    </Box>

                    <Box flex={1}>
                      <Typography fontSize={12} fontWeight={750} color={ink}>
                        {alert.title}
                      </Typography>
                      <Typography fontSize={10} color={muted}>
                        {alert.device}
                      </Typography>
                      <Typography fontSize={10} color={muted} mt={0.4}>
                        {alert.time}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: "24px",
                p: 2.5,
                height: "100%",
                border: "1px solid #E5E9E2",
                bgcolor: "#E9EEE7",
              }}
            >
              <Typography fontSize={17} fontWeight={800} color={green}>
                Household Safety
              </Typography>
              <Typography fontSize={11} color={muted} mt={0.5}>
                Current monitoring summary
              </Typography>

              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                py={3}
              >
                <Box
                  sx={{
                    width: 135,
                    height: 135,
                    borderRadius: "50%",
                    border: "10px solid #C8D8C9",
                    borderTopColor: gold,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    bgcolor: "#F8F7F0",
                  }}
                >
                  <ShieldCheck size={27} color={sage} />
                  <Typography fontWeight={850} fontSize={17} color={green}>
                    {safeCount}/{geysers.length}
                  </Typography>
                  <Typography fontSize={9} color={muted}>
                    SAFE DEVICES
                  </Typography>
                </Box>
              </Box>

              <Stack spacing={1.5}>
                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={11} color={ink}>
                    Safe
                  </Typography>
                  <Typography fontSize={11} fontWeight={750} color={ink}>
                    {safeCount}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(safeCount / geysers.length) * 100}
                  sx={{
                    height: 7,
                    borderRadius: 5,
                    bgcolor: "#D5DFD4",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: "#527C70",
                      borderRadius: 5,
                    },
                  }}
                />

                <Box display="flex" justifyContent="space-between">
                  <Typography fontSize={11} color={ink}>
                    Warnings
                  </Typography>
                  <Typography fontSize={11} fontWeight={750} color={ink}>
                    {warningCount}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(warningCount / geysers.length) * 100}
                  sx={{
                    height: 7,
                    borderRadius: 5,
                    bgcolor: "#D5DFD4",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: gold,
                      borderRadius: 5,
                    },
                  }}
                />
              </Stack>

              <Typography
                fontSize={10}
                color={muted}
                mt={2}
                lineHeight={1.6}
              >
                An offline device has an unknown monitoring status. Check its
                connection before relying on its latest readings.
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* MAINTENANCE */}

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "24px",
            border: "1px solid #E5E9E2",
            bgcolor: "#FFFFFF",
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar
                sx={{
                  bgcolor: "#F4EBD9",
                  color: "#A47736",
                  width: 42,
                  height: 42,
                }}
              >
                <Wrench size={20} />
              </Avatar>
              <Box>
                <Typography fontSize={15} fontWeight={800} color={ink}>
                  Maintenance & Service
                </Typography>
                <Typography fontSize={11} color={muted}>
                  Keep track of your geyser servicing
                </Typography>
              </Box>
            </Box>

            <Button
              endIcon={<ChevronRight size={15} />}
              onClick={() => handleNavigation("Maintenance")}
              sx={{
                color: green,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              View
            </Button>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box display="flex" alignItems="center" gap={1}>
            <Clock size={16} color={sage} />
            <Typography fontSize={12} color={muted}>
              No maintenance schedule has been configured yet.
            </Typography>
          </Box>
        </Paper>

        <Typography
          textAlign="center"
          color={muted}
          fontSize={10}
          mt={4}
          mb={1}
        >
          GEYSERGUARD · Intelligent Monitoring. Proactive Protection.
        </Typography>
      </Box>
    </Box>
  );
}
