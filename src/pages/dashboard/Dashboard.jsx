import React, { useState } from 'react';
import { Box, Grid, Paper, Typography, Avatar, IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions, ToggleButton, ToggleButtonGroup } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import ListAltIcon from '@mui/icons-material/ListAlt';
import GroupIcon from '@mui/icons-material/Group';
import ImageIcon from '@mui/icons-material/Image';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PieChartIcon from '@mui/icons-material/PieChart';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import mioLogo from '../../assets/mio-logo.png';

const stats = [
  { label: 'Total Sales', value: '₹9,83,410', icon: <CurrencyRupeeIcon fontSize="large" sx={{ color: '#CD8429' }} /> },
  { label: 'Total Orders', value: '58,375', icon: <ListAltIcon fontSize="large" sx={{ color: '#CD8429' }} /> },
  { label: 'Total Users', value: '237,782', icon: <GroupIcon fontSize="large" sx={{ color: '#CD8429' }} /> },
];

const menu = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { label: 'Banners', icon: <ImageIcon />, path: '/admin/dashboard/banners' },
    { label: 'Orders', icon: <ShoppingCartIcon />, path: '/admin/dashboard/orders' },
    { label: 'Categories', icon: <CategoryIcon />, path: '/admin/dashboard/categories' },
    { label: 'Products', icon: <InventoryIcon />, path: '/admin/dashboard/products' },
    { label: 'Settings', icon: <SettingsIcon />, path: '/admin/dashboard/settings' },
    { label: 'Logout', icon: <LogoutIcon />, path: '/admin/login', color: 'error' },
];

const DashboardHome = () => {
  const [timeRange, setTimeRange] = useState('weekly');

  // Mock data for revenue trends
  const revenueData = {
    daily: [
      { day: 'Mon', revenue: 45000 },
      { day: 'Tue', revenue: 52000 },
      { day: 'Wed', revenue: 48000 },
      { day: 'Thu', revenue: 61000 },
      { day: 'Fri', revenue: 55000 },
      { day: 'Sat', revenue: 72000 },
      { day: 'Sun', revenue: 68000 }
    ],
    weekly: [
      { week: 'Week 1', revenue: 320000 },
      { week: 'Week 2', revenue: 380000 },
      { week: 'Week 3', revenue: 350000 },
      { week: 'Week 4', revenue: 420000 }
    ],
    monthly: [
      { month: 'Jan', revenue: 1200000 },
      { month: 'Feb', revenue: 1350000 },
      { month: 'Mar', revenue: 1420000 },
      { month: 'Apr', revenue: 1580000 },
      { month: 'May', revenue: 1650000 },
      { month: 'Jun', revenue: 1720000 },
      { month: 'Jul', revenue: 1850000 },
      { month: 'Aug', revenue: 1920000 },
      { month: 'Sep', revenue: 1980000 },
      { month: 'Oct', revenue: 2050000 },
      { month: 'Nov', revenue: 2180000 },
      { month: 'Dec', revenue: 2250000 }
    ],
    yearly: [
      { year: '2021', revenue: 9200000 },
      { year: '2022', revenue: 10800000 },
      { year: '2023', revenue: 12500000 },
      { year: '2024', revenue: 14200000 },
      { year: '2025', revenue: 15800000 }
    ]
  };

  // Mock data for revenue by category
  const categoryData = [
    { name: 'Grocery', revenue: 450000, percentage: 35, color: '#CD8429' },
    { name: 'Fresh Produce', revenue: 320000, percentage: 25, color: '#4CAF50' },
    { name: 'Dairy', revenue: 280000, percentage: 22, color: '#2196F3' },
    { name: 'Beverages', revenue: 180000, percentage: 14, color: '#FF9800' },
    { name: 'Others', revenue: 70000, percentage: 4, color: '#9C27B0' }
  ];

  const currentData = revenueData[timeRange] || revenueData.weekly;
  const maxRevenue = currentData.length > 0 ? Math.max(...currentData.map(item => item.revenue)) : 0;

  return (
    <Box sx={{ flex: 1, p: { xs: 2, sm: 3, md: 4 }, bgcolor: '#f5f5f5', height: '100vh', width: '100%', overflow: 'auto' }}>
      <Typography variant="h5" fontWeight={700} mb={2} sx={{ color: '#333' }}>Dashboard</Typography>
      
      {/* Stats Cards */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
        gap: 2, 
        mb: 2 
      }}>
        {stats.map(stat => (
          <Paper key={stat.label} sx={{ 
            p: 3, 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2.5, 
            height: 110, 
            width: '100%',
            minWidth: 0,
            flexShrink: 0,
            borderRadius: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              transform: 'translateY(-2px)'
            }
          }}>
              <Box sx={{ 
                p: 1.5, 
                borderRadius: 2, 
                backgroundColor: 'rgba(205, 132, 41, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {stat.icon}
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>{stat.label}</Typography>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#333' }}>{stat.value}</Typography>
              </Box>
            </Paper>
          ))}
        </Box>

      {/* Revenue Trends Chart */}
      <Grid container spacing={3} sx={{ mb: 2 }}>
        <Grid item xs={12} md={8} lg={9} xl={10} sx={{ flexGrow: 1 }}>
          <Paper sx={{ 
            p: 3, 
            height: { xs: 400, md: 480 }, 
            width: '100%',
            minWidth: '100%',
            maxWidth: '100%',
            borderRadius: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ 
                  p: 1, 
                  borderRadius: 1.5, 
                  backgroundColor: 'rgba(205, 132, 41, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <TrendingUpIcon sx={{ color: '#CD8429', fontSize: '1.5rem' }} />
                </Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#333' }}>Revenue Trends</Typography>
              </Box>
              <ToggleButtonGroup
                value={timeRange}
                exclusive
                onChange={(e, newValue) => newValue && setTimeRange(newValue)}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    borderColor: '#CD8429',
                    color: '#666',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    px: 2,
                    py: 0.75,
                    '&.Mui-selected': {
                      backgroundColor: '#CD8429',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#B67324',
                      }
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(205, 132, 41, 0.1)',
                    }
                  }
                }}
              >
                <ToggleButton value="daily">Daily</ToggleButton>
                <ToggleButton value="weekly">Weekly</ToggleButton>
                <ToggleButton value="monthly">Monthly</ToggleButton>
                <ToggleButton value="yearly">Yearly</ToggleButton>
              </ToggleButtonGroup>
            </Box>
            
            {/* Simple Bar Chart */}
            <Box sx={{ height: 400, width: '100%', display: 'flex', alignItems: 'end', justifyContent: 'space-between', px: 2, py: 2 }}>
              {currentData && currentData.length > 0 ? currentData.map((item, index) => (
                <Box key={index} sx={{ 
                  width: `${100 / Math.max(currentData.length, 12)}%`, 
                  maxWidth: `${100 / 12}%`,
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  px: 0.5 
                }}>
                  <Box
                    sx={{
                      width: '60%',
                      height: `${(item.revenue / maxRevenue) * 320}px`,
                      backgroundColor: '#CD8429',
                      borderRadius: '6px 6px 0 0',
                      minHeight: '32px',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 4px rgba(205, 132, 41, 0.2)',
                      '&:hover': {
                        backgroundColor: '#B67324',
                        transform: 'scaleY(1.05)',
                        boxShadow: '0 4px 8px rgba(205, 132, 41, 0.3)'
                      }
                    }}
                  />
                  <Typography variant="caption" sx={{ mt: 1.5, fontWeight: 600, color: '#333', fontSize: '0.7rem', textAlign: 'center', wordBreak: 'break-word' }}>
                    {timeRange === 'daily' ? item.day : timeRange === 'weekly' ? item.week : timeRange === 'monthly' ? item.month : item.year}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.65rem', textAlign: 'center' }}>
                    ₹{timeRange === 'yearly' ? (item.revenue / 1000000).toFixed(1) + 'M' : (item.revenue / 1000).toFixed(0) + 'K'}
                  </Typography>
                </Box>
              )) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                  <Typography color="text.secondary">No data available</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Revenue by Category */}
        <Grid item xs={12} md={4} lg={3} xl={2} sx={{ flexShrink: 0 }}>
          <Paper sx={{ 
            p: 3, 
            height: { xs: 400, md: 480 }, 
            borderRadius: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <Box sx={{ 
                p: 1, 
                borderRadius: 1.5, 
                backgroundColor: 'rgba(205, 132, 41, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <PieChartIcon sx={{ color: '#CD8429', fontSize: '1.5rem' }} />
              </Box>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#333' }}>Revenue by Category</Typography>
            </Box>
            
            <Box sx={{ 
              height: 360, 
              display: 'flex', 
              flexDirection: 'column', 
              gap: 2, 
              overflow: 'auto', 
              pr: 1,
              pb: 2,
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#CD8429',
                borderRadius: '3px',
                '&:hover': {
                  background: '#B67324',
                }
              }
            }}>
              {categoryData.map((category, index) => (
                <Box key={index} sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2,
                  p: 1.5,
                  borderRadius: 1.5,
                  transition: 'all 0.3s ease',
                  minHeight: 50,
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.02)',
                    transform: 'translateX(4px)'
                  }
                }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: category.color,
                      flexShrink: 0,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" fontWeight={600} sx={{ color: '#333' }}>{category.name}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{category.percentage}%</Typography>
                    </Box>
                    <Box sx={{ width: '100%', height: 8, backgroundColor: '#f5f5f5', borderRadius: 4, overflow: 'hidden' }}>
                      <Box
                        sx={{
                          width: `${category.percentage}%`,
                          height: '100%',
                          backgroundColor: category.color,
                          borderRadius: 4,
                          transition: 'width 0.8s ease',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                        }}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontWeight: 500 }}>
                      ₹{(category.revenue / 1000).toFixed(0)}K
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

      </Grid>
    </Box>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState(location.pathname);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const handleMenuClick = (item) => {
    setActive(item.path);
    navigate(item.path);
  };

  const handleLogout = () => {
    setLogoutDialogOpen(false);
    // Add your logout logic here
    navigate('/admin/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      {/* Sidebar */}
  <Box sx={{ width: { xs: 64, sm: 180, md: 220 }, minWidth: { xs: 64, sm: 180, md: 220 }, bgcolor: 'white', p: { xs: 1, sm: 2 }, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRight: '2px solid #e0e0e0', pt: 18 }}>
        <Box sx={{ height: 40, width: '100%' }}></Box>
        <Avatar sx={{ mb: 4, width: 120, height: 120, border: '2px solid #CD8429', bgcolor: 'white', '& img': { objectFit: 'contain', padding: '12px', marginLeft: '8px' } }} src={mioLogo} alt="miO Logo" />
        {menu.map((item, index) => (
          <Box key={item.label} sx={{ width: '100%', mb: item.label === 'Settings' ? 5 : 1 }}>
            <IconButton
              color={item.color || 'inherit'}
              data-active={active === item.path}
              onClick={() => {
                if (item.label === 'Logout') {
                  setLogoutDialogOpen(true);
                } else {
                  handleMenuClick(item);
                }
              }}
              sx={{
                width: '100%',
                justifyContent: 'flex-start',
                borderRadius: 2,
                border: active === item.path ? '2px solid #CD8429 !important' : '2px solid transparent',
                bgcolor: 'transparent',
                fontWeight: active === item.path ? 600 : 400,
                color: active === item.path ? '#CD8429 !important' : (item.color === 'error' ? 'error.main' : '#666'),
                '&:hover': {
                  border: active === item.path ? '2px solid #CD8429 !important' : '2px solid #CD8429 !important',
                  bgcolor: active === item.path ? 'rgba(205, 132, 41, 0.1)' : 'rgba(205, 132, 41, 0.05)',
                  color: item.color === 'error' ? 'error.main' : '#CD8429 !important',
                },
                '&:focus': {
                  border: '2px solid #CD8429 !important',
                  color: '#CD8429 !important',
                },
                boxShadow: 'none',
              }}
            >
              {item.icon}
              <Typography sx={{ ml: 2, color: active === item.path ? '#CD8429 !important' : (item.color === 'error' ? 'error.main' : '#666'), fontWeight: active === item.path ? 600 : 400, display: { xs: 'none', sm: 'inline' } }}>{item.label}</Typography>
            </IconButton>
          </Box>
        ))}
        <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Logout</DialogTitle>
          <DialogContent>
            <Typography>Do you want to logout?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLogoutDialogOpen(false)} sx={{ color: '#666' }}>Cancel</Button>
            <Button color="error" variant="contained" onClick={handleLogout}>Logout</Button>
          </DialogActions>
        </Dialog>
      </Box>
      {/* Main Content */}
      <Box sx={{ flex: 1, bgcolor: '#f5f5f5', minHeight: '100vh', width: '100%' }}>
        {location.pathname === '/admin/dashboard' ? <DashboardHome /> : <Outlet />}
      </Box>
    </Box>
  );
};

export default Dashboard;
