import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const Orders = () => {
  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', width: '100%' }}>
      <Container>
        <Typography variant="h4" sx={{ mt: 4 }}>Orders Management</Typography>
        {/* Orders list and management UI goes here */}
      </Container>
    </Box>
  );
};

export default Orders;
