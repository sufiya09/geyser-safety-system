import React, { useState } from 'react';
import { Card, Box, Typography, Button, Grid, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const MAX_BANNERS = 6;
const MAX_SIZE_MB = 5;

const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleBannerChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => file.size <= MAX_SIZE_MB * 1024 * 1024);
    if (banners.length + validFiles.length > MAX_BANNERS) {
      setError(`You can upload up to ${MAX_BANNERS} banners.`);
      setSuccess('');
      return;
    }
    if (validFiles.length !== files.length) {
      setError(`Each banner must be less than ${MAX_SIZE_MB} MB.`);
      setSuccess('');
      return;
    }
    setBanners([...banners, ...validFiles.map(file => ({ url: URL.createObjectURL(file), file }))]);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleBannerChange({ target: { files: e.dataTransfer.files } });
  };

  const handleSave = () => {
    if (banners.length === 0) {
      setError('Please upload at least one banner.');
      setSuccess('');
      return;
    }
    setSuccess('Banners saved successfully!');
    setError('');
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f5f5f5', minHeight: '80vh', p: 0 }}>
      <Card sx={{ p: 4, boxShadow: 3, minWidth: 700, maxWidth: 700 }}>
        <Typography variant="h6" fontWeight={700} mb={3}>Manage Banners</Typography>
        <Box
          sx={{
            border: '2px dashed #d3d3d3',
            borderRadius: 4,
            background: '#f8fafd',
            minHeight: 220,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            mb: 2,
            p: 2,
          }}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
        >
          <Box sx={{ mb: 2 }}>
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="8" rx="2" fill="#b0b8c1"/><rect x="8" y="4" width="8" height="4" rx="1" fill="#b0b8c1"/></svg>
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>Drag and drop your file here</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>or</Typography>
          <Button variant="outlined" component="label" sx={{ mb: 2, borderColor: '#CD8429', color: '#CD8429', '&:hover': { borderColor: '#B67324', backgroundColor: 'rgba(205, 132, 41, 0.1)' } }}>
            Browse files
            <input type="file" accept="image/*" multiple hidden onChange={handleBannerChange} />
          </Button>
        </Box>
        <Grid container spacing={2}>
          {banners.map((banner, idx) => (
            <Grid item key={idx} xs={4}>
              <Box sx={{ position: 'relative', border: '1px solid #ccc', borderRadius: 2, p: 1, textAlign: 'center' }}>
                <img src={banner.url} alt={`banner-${idx}`} style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 4 }} />
                <IconButton
                  size="small"
                  color="error"
                  sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'white', boxShadow: 1 }}
                  onClick={() => {
                    setBanners(banners.filter((_, i) => i !== idx));
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ minHeight: 32, mt: 2 }}>
          {error && <Typography color="error">{error}</Typography>}
          {success && <Typography color="success.main">{success}</Typography>}
        </Box>
        <Button variant="contained" fullWidth sx={{ mt: 3, bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }} onClick={handleSave}>Save</Button>
      </Card>
    </Box>
  );
};

export default Banners;
