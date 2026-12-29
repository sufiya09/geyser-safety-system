import { Box, Container, Typography, TextField, Button, InputAdornment, IconButton } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError('Please fill all fields');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email ID');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setSuccess(true);
    setTimeout(() => {
      navigate('/login');
    }, 1500);
  };

  return (
    <Box sx={{ minHeight: '100vh', minWidth: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container maxWidth="xs">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Typography variant="h5" align="center" sx={{ mb: 2 }}>Admin Register</Typography>
          <form style={{ width: '100%' }} onSubmit={handleRegister}>
            <TextField label="Email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} />
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                      onClick={() => setShowPassword(v => !v)} 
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
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                      onClick={() => setShowConfirmPassword(v => !v)} 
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
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            {error && <Typography color="error" align="center">{error}</Typography>}
            {success && <Typography sx={{ color: '#CD8429' }} align="center">Registration successful! Redirecting to login...</Typography>}
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2, bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>Register</Button>
          </form>
          <Typography align="center" sx={{ mt: 2 }}>
            Already have an account?
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
            <Button variant="text" sx={{ color: '#CD8429' }} onClick={() => navigate('/admin/login')}>
              Log in
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Register;
