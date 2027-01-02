
import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  CircularProgress,
} from "@mui/material";

import {
  Visibility,
  VisibilityOff,
  WaterDropOutlined,
  ShieldOutlined,
  AdminPanelSettingsOutlined,
  PersonOutline,
  ArrowForward,
  BoltOutlined,
} from "@mui/icons-material";

import {
  useNavigate,
  Link as RouterLink,
} from "react-router-dom";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../firebase";

function Login() {
  const navigate = useNavigate();

  const [portal, setPortal] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      if (!email.trim() || !password.trim()) {
        setMessageType("warning");
        setMessage("Please enter your email and password.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setMessageType("warning");
        setMessage("Please enter a valid email address.");
        return;
      }

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const loggedInUser = userCredential.user;

      // Fetch the user's Firestore profile.
      const userRef = doc(db, "users", loggedInUser.uid);
      const userSnapshot = await getDoc(userRef);

      if (!userSnapshot.exists()) {
        await signOut(auth);

        setMessageType("error");
        setMessage(
          "Your account profile was not found. Please contact the administrator."
        );
        return;
      }

      const userData = userSnapshot.data();

      // ADMIN LOGIN
      if (portal === "admin") {
        if (
          userData.role?.toLowerCase() !== "admin" ||
          userData.email?.toLowerCase() !== loggedInUser.email?.toLowerCase()
        ) {
          await signOut(auth);

          setMessageType("error");
          setMessage(
            "You do not have permission to access the administrator portal."
          );
          return;
        }

        navigate("/admin/dashboard", { replace: true });
      }

      // NORMAL USER LOGIN
      else {
        if (userData.role?.toLowerCase() !== "user") {
          await signOut(auth);

          setMessageType("error");
          setMessage(
            "This account is not registered as a normal user account."
          );
          return;
        }

        navigate("/user/dashboard", { replace: true });
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessageType("error");

      switch (error.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setMessage("Incorrect email or password.");
          break;

        case "auth/invalid-email":
          setMessage("Please enter a valid email address.");
          break;

        case "auth/too-many-requests":
          setMessage("Too many attempts. Please try again later.");
          break;

        case "auth/network-request-failed":
          setMessage("Network error. Check your internet connection.");
          break;

        default:
          setMessage(
            error.message ||
            "Login failed. Please try again."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setMessage("");

    if (!email.trim()) {
      setMessageType("warning");
      setMessage("Enter your registered email address first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());

      setMessageType("success");
      setMessage("Password reset email sent. Please check your inbox.");
    } catch (error) {
      console.error("Password reset error:", error);

      setMessageType("error");
      setMessage(
        "Unable to send the reset email. Please check the email address."
      );
    }
  };

  return (
    <Box className="gg-page">

      {/* LEFT BRANDING SECTION */}
      <Box className="gg-brand-panel">

        <div className="gg-glow gg-glow-one" />
        <div className="gg-glow gg-glow-two" />
        <div className="gg-gold-line gg-line-one" />
        <div className="gg-gold-line gg-line-two" />
        <div className="gg-gold-line gg-line-three" />

        <Box className="gg-brand-content">

          <Box className="gg-logo">
            <Box className="gg-logo-icon">
              <WaterDropOutlined />
            </Box>

            <Typography className="gg-logo-text">
              GEYSER<span>GUARD</span>
            </Typography>
          </Box>

          <Box className="gg-brand-message">

            <Typography className="gg-eyebrow">
              INTELLIGENT SAFETY MONITORING
            </Typography>

            <Typography className="gg-heading">
              Intelligent Monitoring.
              <br />
              <span>Proactive Protection.</span>
            </Typography>

            <Typography className="gg-description">
              A smarter approach to geyser safety through
              intelligent device monitoring, early hazard
              identification and timely safety alerts.
            </Typography>

            <Box className="gg-feature-list">

              <Box className="gg-feature">
                <ShieldOutlined />
                <Typography>
                  Advanced Safety Monitoring
                </Typography>
              </Box>

              <Box className="gg-feature">
                <BoltOutlined />
                <Typography>
                  Early Risk Identification
                </Typography>
              </Box>

              <Box className="gg-feature">
                <WaterDropOutlined />
                <Typography>
                  Intelligent Device Insights
                </Typography>
              </Box>

            </Box>
          </Box>

          <Box className="gg-brand-footer">
            <Typography>
              SAFETY. INTELLIGENCE. RELIABILITY.
            </Typography>

            <Typography>
              GEYSERGUARD © 2026
            </Typography>
          </Box>

        </Box>
      </Box>

      {/* RIGHT LOGIN SECTION */}
      <Box className="gg-login-panel">

        <Box className="gg-login-wrapper">

          <Box className="gg-mobile-logo">
            <WaterDropOutlined />
            <Typography>GEYSERGUARD</Typography>
          </Box>

          <Box className="gg-welcome">

            <Typography className="gg-welcome-label">
              WELCOME BACK
            </Typography>

            <Typography className="gg-login-title">
              Access your workspace.
            </Typography>

            <Typography className="gg-login-subtitle">
              Sign in to continue to your safety monitoring
              dashboard.
            </Typography>

          </Box>

          <Paper elevation={0} className="gg-login-card">

            <Typography className="gg-field-heading">
              Select Your Access Portal
            </Typography>

            <ToggleButtonGroup
              value={portal}
              exclusive
              fullWidth
              onChange={(e, value) => {
                if (value) {
                  setPortal(value);
                  setMessage("");
                }
              }}
              className="gg-portal-group"
            >

              <ToggleButton value="admin" className="gg-portal">

                <AdminPanelSettingsOutlined />

                <Box>
                  <Typography className="gg-portal-title">
                    Administrator
                  </Typography>

                  <Typography className="gg-portal-subtitle">
                    System Management
                  </Typography>
                </Box>

              </ToggleButton>

              <ToggleButton value="user" className="gg-portal">

                <PersonOutline />

                <Box>
                  <Typography className="gg-portal-title">
                    User
                  </Typography>

                  <Typography className="gg-portal-subtitle">
                    User Access
                  </Typography>
                </Box>

              </ToggleButton>

            </ToggleButtonGroup>

            <Box component="form" onSubmit={handleLogin}>

              <Typography className="gg-field-heading">
                Registered Email Address
              </Typography>

              <TextField
                fullWidth
                placeholder="Enter your email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="gg-input"
                autoComplete="email"
                required
              />

              <Box sx={{ mt: 2.5 }}>

                <Typography className="gg-field-heading">
                  Account Password
                </Typography>

                <TextField
                  fullWidth
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="gg-input"
                  autoComplete="current-password"
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">

                        <IconButton
                          onClick={() =>
                            setShowPassword(!showPassword)
                          }
                          edge="end"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>

                      </InputAdornment>
                    ),
                  }}
                />

              </Box>

              <Box className="gg-options">

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) =>
                        setRememberMe(e.target.checked)
                      }
                      size="small"
                    />
                  }
                  label="Remember me"
                />

                <Button
                  type="button"
                  className="gg-forgot"
                  onClick={handleForgotPassword}
                >
                  Forgot Password?
                </Button>

              </Box>

              {message && (
                <Alert severity={messageType} sx={{ mb: 2 }}>
                  {message}
                </Alert>
              )}

              <Button
                type="submit"
                fullWidth
                className="gg-submit"
                endIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <ArrowForward />
                  )
                }
                disabled={loading}
              >
                {loading ? "Signing in..." : "Access Dashboard"}
              </Button>

              {/* REGISTRATION LINK - USER PORTAL ONLY */}
              {portal === "user" && (
                <Typography
                  sx={{
                    textAlign: "center",
                    mt: 2.5,
                    fontSize: "12px",
                    color: "#78867D",
                  }}
                >
                  Don't have an account?{" "}

                  <Typography
                    component={RouterLink}
                    to="/register"
                    sx={{
                      color: "#A77C3D",
                      fontWeight: 700,
                      textDecoration: "none",
                      "&:hover": {
                        textDecoration: "underline",
                      },
                    }}
                  >
                    Create Account
                  </Typography>

                </Typography>
              )}

            </Box>

          </Paper>

          <Box className="gg-security">
            <ShieldOutlined />

            <Typography>
              Secure access to your monitoring workspace
            </Typography>
          </Box>

        </Box>
      </Box>

      {/* PAGE STYLES */}
      <style>{`

        .gg-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          background: #F3F0E6;
          font-family: "Inter", "Segoe UI", sans-serif;
        }

        .gg-brand-panel {
          width: 48%;
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at 15% 15%, rgba(82,124,112,0.3), transparent 40%),
            linear-gradient(145deg, #172F29, #263F39 55%, #172F29);
          color: #F3F0E6;
        }

        .gg-brand-content {
          min-height: 100vh;
          padding: 55px 9%;
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .gg-logo {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .gg-logo-icon {
          width: 47px;
          height: 47px;
          border: 1px solid #C49A52;
          color: #E8C98D;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gg-logo-icon svg {
          font-size: 29px;
        }

        .gg-logo-text {
          color: #F3F0E6;
          font-size: 21px !important;
          font-weight: 700 !important;
          letter-spacing: 2px !important;
        }

        .gg-logo-text span {
          color: #E8C98D;
        }

        .gg-brand-message {
          max-width: 550px;
          margin: 55px 0;
        }

        .gg-eyebrow {
          color: #C49A52;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 3px !important;
          margin-bottom: 24px !important;
        }

        .gg-heading {
          color: #F3F0E6;
          font-size: clamp(32px, 4vw, 51px) !important;
          font-weight: 600 !important;
          line-height: 1.25 !important;
          letter-spacing: -1.5px !important;
        }

        .gg-heading span {
          color: #E8C98D;
        }

        .gg-description {
          color: #DCE5D9;
          font-size: 15px !important;
          line-height: 1.9 !important;
          max-width: 440px;
          margin-top: 25px !important;
        }

        .gg-feature-list {
          display: flex;
          flex-direction: column;
          gap: 21px;
          margin-top: 42px;
        }

        .gg-feature {
          display: flex;
          align-items: center;
          gap: 15px;
          color: #E8C98D;
        }

        .gg-feature svg {
          font-size: 21px;
        }

        .gg-feature p {
          color: #E2E8DE;
          font-size: 13px;
          letter-spacing: 0.3px;
        }

        .gg-brand-footer {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          border-top: 1px solid rgba(232,201,141,0.22);
          padding-top: 20px;
        }

        .gg-brand-footer p {
          font-size: 9px;
          letter-spacing: 1.5px;
          color: #AEBEB1;
        }

        .gg-login-panel {
          width: 52%;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 45px 7%;
          background: #F3F0E6;
        }

        .gg-login-wrapper {
          width: 100%;
          max-width: 490px;
        }

        .gg-mobile-logo {
          display: none;
        }

        .gg-welcome {
          margin-bottom: 30px;
        }

        .gg-welcome-label {
          color: #A77C3D;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 3px !important;
          margin-bottom: 12px !important;
        }

        .gg-login-title {
          color: #263F39;
          font-size: 31px !important;
          font-weight: 650 !important;
          letter-spacing: -0.8px !important;
        }

        .gg-login-subtitle {
          color: #78867D;
          font-size: 13px !important;
          line-height: 1.7 !important;
          margin-top: 9px !important;
        }

        .gg-login-card {
          padding: 29px;
          border: 1px solid #E2DFD3;
          border-radius: 17px !important;
          background: #FBFAF6 !important;
          box-shadow: 0 15px 45px rgba(38,63,57,0.07) !important;
        }

        .gg-field-heading {
          color: #36574B;
          font-size: 12px !important;
          font-weight: 700 !important;
          margin-bottom: 11px !important;
        }

        .gg-portal-group {
          display: flex;
          gap: 12px;
          margin-bottom: 27px !important;
        }

        .gg-portal-group .gg-portal {
          flex: 1;
          border: 1px solid #DCE2D9 !important;
          border-radius: 11px !important;
          padding: 14px 10px;
          display: flex;
          gap: 10px;
          justify-content: flex-start;
          text-align: left;
          color: #527C70;
          text-transform: none;
        }

        .gg-portal-group .gg-portal.Mui-selected {
          background: #E8EEE5 !important;
          color: #263F39 !important;
          border: 1px solid #C49A52 !important;
        }

        .gg-portal svg {
          font-size: 26px;
        }

        .gg-portal-title {
          font-size: 11px !important;
          font-weight: 700 !important;
        }

        .gg-portal-subtitle {
          font-size: 9px !important;
          color: #78867D;
          margin-top: 3px !important;
        }

        .gg-input .MuiOutlinedInput-root {
          background: #FFFFFF;
          border-radius: 9px;
          font-size: 13px;
        }

        .gg-input .MuiOutlinedInput-notchedOutline {
          border-color: #DCE2D9;
        }

        .gg-input .MuiOutlinedInput-root:hover
        .MuiOutlinedInput-notchedOutline {
          border-color: #527C70;
        }

        .gg-input .MuiOutlinedInput-root.Mui-focused
        .MuiOutlinedInput-notchedOutline {
          border-color: #C49A52;
          border-width: 1.5px;
        }

        .gg-input input {
          padding: 14px;
        }

        .gg-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 13px 0 23px;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gg-options .MuiFormControlLabel-label {
          color: #78867D;
          font-size: 11px;
        }

        .gg-options .MuiCheckbox-root {
          color: #527C70;
          padding: 5px;
        }

        .gg-options .MuiCheckbox-root.Mui-checked {
          color: #527C70;
        }

        .gg-forgot {
          color: #A77C3D !important;
          font-size: 10px !important;
          text-transform: none !important;
          font-weight: 600 !important;
        }

        .gg-submit {
          background: #263F39 !important;
          color: #F3F0E6 !important;
          padding: 13px !important;
          border-radius: 9px !important;
          text-transform: none !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          letter-spacing: 0.4px !important;
          box-shadow: none !important;
          transition: all 0.3s ease !important;
        }

        .gg-submit:hover {
          background: #172F29 !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(38,63,57,0.15) !important;
        }

        .gg-submit:disabled {
          opacity: 0.7;
          color: #F3F0E6 !important;
        }

        .gg-security {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-top: 25px;
          color: #89958A;
        }

        .gg-security svg {
          font-size: 15px;
          color: #527C70;
        }

        .gg-security p {
          font-size: 10px;
        }

        .gg-glow {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          pointer-events: none;
        }

        .gg-glow-one {
          width: 300px;
          height: 300px;
          background: rgba(196,154,82,0.13);
          top: 25%;
          right: -150px;
        }

        .gg-glow-two {
          width: 250px;
          height: 250px;
          background: rgba(82,124,112,0.2);
          bottom: 5%;
          left: -100px;
        }

        .gg-gold-line {
          position: absolute;
          width: 650px;
          height: 250px;
          border: 1px solid rgba(232,201,141,0.17);
          border-radius: 50%;
          transform: rotate(-25deg);
          pointer-events: none;
          animation: gg-float 12s ease-in-out infinite alternate;
        }

        .gg-line-one {
          top: 20%;
          left: -300px;
        }

        .gg-line-two {
          top: 35%;
          left: -250px;
          animation-delay: 2s;
        }

        .gg-line-three {
          top: 50%;
          left: -200px;
          animation-delay: 4s;
        }

        @keyframes gg-float {
          from { transform: rotate(-25deg) translateY(-10px); }
          to { transform: rotate(-20deg) translateY(15px); }
        }

        @media (max-width: 900px) {
          .gg-brand-panel { width: 42%; }
          .gg-login-panel { width: 58%; padding: 35px 5%; }
          .gg-brand-content { padding: 40px 7%; }
          .gg-heading { font-size: 36px !important; }
          .gg-login-card { padding: 22px; }
        }

        @media (max-width: 650px) {
          .gg-page { flex-direction: column; }

          .gg-brand-panel {
            display: none;
          }

          .gg-login-panel {
            width: 100%;
            min-height: 100vh;
            padding: 35px 20px;
          }

          .gg-mobile-logo {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #263F39;
            margin-bottom: 35px;
          }

          .gg-mobile-logo svg {
            color: #A77C3D;
            font-size: 29px;
          }

          .gg-mobile-logo p {
            font-weight: 800;
            letter-spacing: 1.5px;
            font-size: 16px;
          }

          .gg-login-title {
            font-size: 26px !important;
          }

          .gg-login-card {
            padding: 20px;
          }

          .gg-portal-group {
            gap: 7px;
          }

          .gg-portal-group .gg-portal {
            padding: 10px 6px;
            gap: 5px;
          }

          .gg-portal svg {
            font-size: 21px;
          }

          .gg-brand-footer {
            justify-content: center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gg-gold-line {
            animation: none;
          }
        }

      `}</style>

    </Box>
  );
}

export default Login;
