import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const Customers = () => {
  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', width: '100%' }}>
      <Container>
        <Typography variant="h4" sx={{ mt: 4 }}>Customers Management</Typography>
        {/* List, View, Edit, Remove UI will go here */}
      </Container>
    </Box>
  );
};

export default Customers;
