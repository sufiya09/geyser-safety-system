import React from 'react';
import { Box, Typography, Button } from '@mui/material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to console in development
    if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
      console.error('Error caught by boundary:', error, errorInfo);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            p: 4,
            textAlign: 'center',
            bgcolor: '#f5f5f5',
          }}
        >
          <Typography variant="h4" color="error" gutterBottom>
            Something went wrong
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500 }}>
            We're sorry, but something unexpected happened. Please try refreshing the page or contact support if the problem persists.
          </Typography>
                      <Button 
              variant="contained" 
              onClick={this.handleReload}
              sx={{ mb: 2, bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}
            >
            Refresh Page
          </Button>
          {typeof window !== 'undefined' && window.location.hostname === 'localhost' && this.state.error && (
            <Box sx={{ mt: 3, p: 2, bgcolor: '#fff', borderRadius: 1, maxWidth: 600 }}>
              <Typography variant="h6" gutterBottom>
                Error Details (Development Only)
              </Typography>
              <Typography variant="body2" component="pre" sx={{ 
                overflow: 'auto', 
                maxHeight: 200,
                bgcolor: '#f5f5f5',
                p: 1,
                borderRadius: 1,
                fontSize: '0.75rem'
              }}>
                {this.state.error.toString()}
              </Typography>
            </Box>
          )}
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
