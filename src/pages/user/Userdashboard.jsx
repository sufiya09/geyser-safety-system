import React from "react";
import { Box, Typography, Paper } from "@mui/material";

function UserDashboard() {
  return (
    <Box sx={{ minHeight: "100vh", p: 4, bgcolor: "#F4F9FB" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="#062B42">
          GEYSER SAFETY
        </Typography>

        <Typography variant="h5" sx={{ mt: 3 }}>
          Field Worker Dashboard
        </Typography>

        <Typography sx={{ mt: 1, color: "#718590" }}>
          Welcome to the Field Worker portal.
        </Typography>
      </Paper>
    </Box>
  );
}

export default UserDashboard;
