import React, { useState } from 'react';
import { Card, Box, Container, Typography, TextField, Button, IconButton, InputAdornment } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

const Settings = () => {
  const [fullName, setFullName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ fullName: '', currentPassword: '', newPassword: '' });

  const handleSave = () => {
    let errors = { fullName: '', currentPassword: '', newPassword: '' };
    if (!fullName.trim()) errors.fullName = 'Full Name is required.';
    if (!currentPassword) errors.currentPassword = 'Current Password is required.';
    if (!newPassword) errors.newPassword = 'New Password is required.';
    if (currentPassword && newPassword && currentPassword === newPassword) {
      errors.newPassword = 'Current and New password cannot be same.';
    }
    setFieldErrors(errors);
    if (Object.values(errors).some(e => e)) {
      setError('');
      setSuccess('');
      return;
    }
    // Simulate save logic
    setSuccess('Password updated successfully!');
    setError('');
    setCurrentPassword('');
    setNewPassword('');
    setFieldErrors({ fullName: '', currentPassword: '', newPassword: '' });
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f5f5f5', minHeight: '80vh', p: 0 }}>
      <Card sx={{ p: 4, boxShadow: 3, minWidth: 700, maxWidth: 700 }}>
        <Typography variant="h6" fontWeight={700} mb={3}>Update Profile</Typography>
        <TextField
          label="Full Name"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!fieldErrors.fullName}
          helperText={fieldErrors.fullName}
        />
        <TextField
          label="Current Password"
          type={showCurrentPassword ? 'text' : 'password'}
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!fieldErrors.currentPassword}
          helperText={fieldErrors.currentPassword}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton 
                  onClick={() => setShowCurrentPassword(v => !v)} 
                  edge="end" 
                  disableRipple
                  sx={{ 
                    '&:hover': { 
                      backgroundColor: 'transparent' 
                    },
                    '&:focus': { 
                      backgroundColor: 'transparent' 
                    }
                  }}
                >
                  {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <TextField
          label="New Password"
          type={showNewPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!fieldErrors.newPassword}
          helperText={fieldErrors.newPassword}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton 
                  onClick={() => setShowNewPassword(v => !v)} 
                  edge="end" 
                  disableRipple
                  sx={{ 
                    '&:hover': { 
                      backgroundColor: 'transparent' 
                    },
                    '&:focus': { 
                      backgroundColor: 'transparent' 
                    }
                  }}
                >
                  {showNewPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <Box sx={{ minHeight: 32, mt: 2 }}>
          {error && <Typography color="error">{error}</Typography>}
          {success && <Typography color="success.main">{success}</Typography>}
        </Box>
        <Button variant="contained" fullWidth sx={{ mt: 3, bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }} onClick={handleSave}>Save</Button>
      </Card>
    </Box>
  );
};

export default Settings;
