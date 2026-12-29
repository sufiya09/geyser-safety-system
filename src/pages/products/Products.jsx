import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Paper,
  Grid,
  Card,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import InventoryIcon from '@mui/icons-material/Inventory';

// Import constants
import { initialCategories, initialProducts, packSizeOptions, unitOptions, packagingTypeOptions, variantsOptions } from '../../utils/constants';

const Products = () => {
  const [deleteProdId, setDeleteProdId] = useState(null);
  const [viewProd, setViewProd] = useState(null);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState('');
  const [products, setProducts] = useState(initialProducts);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', enabled: true });
  const [search, setSearch] = useState('');
  const [media, setMedia] = useState([]); // For images, gifs, videos
  const [primaryMedia, setPrimaryMedia] = useState(null);
  const [packaging, setPackaging] = useState({ packSize: '', unit: '', type: '', variants: '' });
  const [pricing, setPricing] = useState({ mrp: '', sellingPrice: '' });
  const [inventory, setInventory] = useState({ stockQty: '', stockStatus: true, maxPurchase: '' });
  const [category, setCategory] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  // Add validation state
  const [fieldErrors, setFieldErrors] = useState({ name: '', sku: '', brand: '', category: '' });
  // Add packaging field errors
  const [packagingErrors, setPackagingErrors] = useState({ packSize: '', unit: '', type: '', variants: '' });
  // Add pricing field errors
  const [pricingErrors, setPricingErrors] = useState({ sellingPrice: '' });



  const handleOpen = (prod = null) => {
    setViewProd(null);
    if (prod) {
      setEditId(prod.id);
      setForm({ name: prod.name, description: prod.description, enabled: prod.enabled });
      setImage(prod.image || null);
    } else {
      setEditId(null);
      setForm({ name: '', description: '', enabled: true });
      setImage(null);
    }
    setImageError('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setForm({ name: '', description: '', enabled: true });
    setImage(null);
    setImageError('');
    setViewProd(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) {
          setImageError('Image size should not exceed 2 MB.');
          setImage(null);
        } else {
          setImageError('');
          const reader = new FileReader();
          reader.onload = (ev) => setImage(ev.target.result);
          reader.readAsDataURL(file);
        }
      } else {
        setImage(null);
        setImageError('');
      }
    } else if (name === 'description') {
      if (value.length <= 150) {
        setForm((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }
  };

  // Media upload handler
  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);
    if (media.length + files.length > 6) {
      setImageError('You can upload up to 6 media files only.');
      return;
    }
    setImageError('');
    setMedia([...media, ...files.map(file => ({
      url: URL.createObjectURL(file),
      file,
      type: file.type
    }))]);
  };

  const handleSave = () => {
    let errors = { name: '', sku: '', brand: '', category: '' };
    if (!form.name.trim()) errors.name = 'Product Name is required';
    if (!sku.trim()) errors.sku = 'SKU is required';
    if (!brand.trim()) errors.brand = 'Brand is required';
    if (!category) errors.category = 'Category is required';
    setFieldErrors(errors);
    if (Object.values(errors).some(e => e)) return;
    if (imageError) return;

    let pErrors = { packSize: '', unit: '', type: '', variants: '' };
    if (!packaging.packSize) pErrors.packSize = 'Pack Size is required';
    if (!packaging.unit) pErrors.unit = 'Unit of Measurement is required';
    if (!packaging.type) pErrors.type = 'Packaging Type is required';
    if (!packaging.variants) pErrors.variants = 'Variants is required';
    setPackagingErrors(pErrors);
    if (Object.values(pErrors).some(e => e)) return;

    let prErrors = { sellingPrice: '' };
    if (!pricing.sellingPrice) prErrors.sellingPrice = 'Selling Price is required';
    setPricingErrors(prErrors);
    if (Object.values(prErrors).some(e => e)) return;

    const productData = {
      id: editId ? editId : Date.now(),
      ...form,
      image,
      sku,
      brand,
      category,
      description,
      packaging,
      pricing,
      inventory,
    };
    if (editId) {
      setProducts((prev) =>
        prev.map((prod) =>
          prod.id === editId ? productData : prod
        )
      );
    } else {
      setProducts((prev) => [
        ...prev,
        productData
      ]);
    }
    handleClose();
  };

  const handleDelete = (id) => {
    setProducts((prev) => prev.filter((prod) => prod.id !== id));
    setDeleteProdId(null);
  };



  const filteredProducts = products.filter(prod =>
    prod.name.toLowerCase().includes(search.toLowerCase()) ||
    prod.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', display: 'flex' }}>
      <Box sx={{ flex: 1, px: 4, py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight={700}>Products</Typography>
          <Button variant="contained" onClick={() => handleOpen()} startIcon={<InventoryIcon />} sx={{ bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>Create Product</Button>
        </Box>
        <TextField
          label="Search Products"
          variant="outlined"
          value={search}
          onChange={e => setSearch(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />
        <Paper sx={{ p: 0, maxHeight: 'calc(100vh - 220px)', overflow: 'auto', mb: 4, pb: '60px', pt: 0, width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 3, background: '#f0f0f0' }}>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Product Name</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>SKU</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Brand</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Category</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Selling Price</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>In Stock</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(prod => (
                <tr key={prod.id} style={{ background: '#fff' }}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{prod.name}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{prod.sku}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{prod.brand}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{prod.category}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{prod.pricing && prod.pricing.sellingPrice ? `₹${prod.pricing.sellingPrice}` : '-'}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                    <span style={{ color: prod.inventory && prod.inventory.stockStatus ? 'green' : 'red', fontWeight: 600 }}>
                      {prod.inventory && prod.inventory.stockStatus ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                    {/* Remove view (eye) icon */}
                    <IconButton size="small" sx={{ color: '#CD8429' }} onClick={() => {
                      setViewProd(null);
                      handleOpen(prod);
                    }}><EditIcon /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteProdId(prod.id)}><DeleteIcon /></IconButton>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '24px' }}>No products found.</td></tr>
              )}
            </tbody>
          </table>
        </Paper>
        {/* Dialogs rendered outside table for reliable visibility */}
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Product' : 'Create Product'}</DialogTitle>
          <DialogContent dividers>
            {/* Basic Product Info */}
            <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Basic Product Info</Typography>
              <Grid container direction="column" spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Product Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                    error={!!fieldErrors.name}
                    helperText={fieldErrors.name}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="SKU"
                    name="sku"
                    value={sku}
                    onChange={e => setSku(e.target.value)}
                    fullWidth
                    required
                    margin="normal"
                    error={!!fieldErrors.sku}
                    helperText={fieldErrors.sku}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Brand"
                    name="brand"
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    fullWidth
                    required
                    margin="normal"
                    error={!!fieldErrors.brand}
                    helperText={fieldErrors.brand}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required error={!!fieldErrors.category} margin="normal">
                    <InputLabel id="category-label">Select Category</InputLabel>
                    <Select
                      labelId="category-label"
                      value={category}
                      label="Select Category"
                      onChange={e => setCategory(e.target.value)}
                    >
                      <MenuItem value=""><em>Select Category</em></MenuItem>
                      {initialCategories.map(cat => (
                        <MenuItem key={cat.id} value={cat.name}>{cat.name}</MenuItem>
                      ))}
                    </Select>
                    {fieldErrors.category && <Typography color="error" variant="caption">{fieldErrors.category}</Typography>}
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Typography sx={{ mt: 2, mb: 1, fontWeight: 400 }}>
                    Description
                  </Typography>
                  <TextField
                    placeholder="Type your description..."
                    name="description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    fullWidth
                    multiline
                    minRows={5}
                    variant="outlined"
                  />
                </Grid>
              </Grid>
            </Card>

            {/* Packaging & Variants */}
            <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Packaging & Variants</Typography>
              <Grid container direction="column" spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth required error={!!packagingErrors.packSize} margin="normal">
                    <InputLabel id="pack-size-label">Pack Size</InputLabel>
                    <Select
                      labelId="pack-size-label"
                      value={packaging.packSize}
                      label="Pack Size"
                      onChange={e => setPackaging({ ...packaging, packSize: e.target.value })}
                    >
                      {packSizeOptions.map(opt => (
                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                      ))}
                    </Select>
                    {packagingErrors.packSize && <Typography color="error" variant="caption">{packagingErrors.packSize}</Typography>}
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required error={!!packagingErrors.unit} margin="normal">
                    <InputLabel id="unit-label">Unit of Measurement</InputLabel>
                    <Select
                      labelId="unit-label"
                      value={packaging.unit}
                      label="Unit of Measurement"
                      onChange={e => setPackaging({ ...packaging, unit: e.target.value })}
                    >
                      {unitOptions.map(opt => (
                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                      ))}
                    </Select>
                    {packagingErrors.unit && <Typography color="error" variant="caption">{packagingErrors.unit}</Typography>}
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required error={!!packagingErrors.type} margin="normal">
                    <InputLabel id="packaging-type-label">Packaging Type</InputLabel>
                    <Select
                      labelId="packaging-type-label"
                      value={packaging.type}
                      label="Packaging Type"
                      onChange={e => setPackaging({ ...packaging, type: e.target.value })}
                    >
                      {packagingTypeOptions.map(opt => (
                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                      ))}
                    </Select>
                    {packagingErrors.type && <Typography color="error" variant="caption">{packagingErrors.type}</Typography>}
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required error={!!packagingErrors.variants} margin="normal">
                    <InputLabel id="variants-label">Variants</InputLabel>
                    <Select
                      labelId="variants-label"
                      value={packaging.variants}
                      label="Variants"
                      onChange={e => setPackaging({ ...packaging, variants: e.target.value })}
                    >
                      {variantsOptions.map(opt => (
                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                      ))}
                    </Select>
                    {packagingErrors.variants && <Typography color="error" variant="caption">{packagingErrors.variants}</Typography>}
                  </FormControl>
                </Grid>
              </Grid>
            </Card>

            {/* Pricing */}
            <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Pricing</Typography>
              <Grid container direction="column" spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Selling Price"
                    value={pricing.sellingPrice}
                    onChange={e => setPricing({ ...pricing, sellingPrice: e.target.value })}
                    fullWidth
                    required
                    margin="normal"
                    error={!!pricingErrors.sellingPrice}
                    helperText={pricingErrors.sellingPrice}
                    InputProps={{
                      startAdornment: <span style={{ marginRight: 8, color: '#555', fontWeight: 600 }}>&#8377;</span>
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="MRP"
                    value={pricing.mrp}
                    onChange={e => setPricing({ ...pricing, mrp: e.target.value })}
                    fullWidth
                    margin="normal"
                    InputProps={{
                      startAdornment: <span style={{ marginRight: 8, color: '#555', fontWeight: 600 }}>&#8377;</span>
                    }}
                  />
                </Grid>
              </Grid>
            </Card>

            {/* Inventory */}
            <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Inventory</Typography>
              <Grid container direction="column" spacing={2}>
                <Grid item xs={12}><TextField label="Stock Quantity" value={inventory.stockQty} onChange={e => setInventory({ ...inventory, stockQty: e.target.value })} fullWidth /></Grid>
                <Grid item xs={12}><TextField label="Max Purchase Limit" value={inventory.maxPurchase} onChange={e => setInventory({ ...inventory, maxPurchase: e.target.value })} fullWidth /></Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={<Switch checked={inventory.stockStatus} onChange={e => setInventory({ ...inventory, stockStatus: e.target.checked })} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#CD8429' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#CD8429' } }} />}
                    label="In Stock"
                  />
                </Grid>
              </Grid>
            </Card>

            {/* Images & Media */}
            <Card sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Images & Media</Typography>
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
                onDrop={e => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files);
                  handleMediaChange({ target: { files } });
                }}
              >
                <Box sx={{ mb: 2 }}>
                  {/* You can replace with an SVG or image for the box and paper icon */}
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="8" rx="2" fill="#b0b8c1"/><rect x="8" y="4" width="8" height="4" rx="1" fill="#b0b8c1"/></svg>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>Drag and drop your file here</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>or</Typography>
                <Button variant="outlined" component="label" sx={{ mb: 2, borderColor: '#CD8429', color: '#CD8429', '&:hover': { borderColor: '#B67324', backgroundColor: 'rgba(205, 132, 41, 0.1)' } }}>
                  Browse files
                  <input type="file" accept="image/*,video/*,.gif" multiple hidden onChange={handleMediaChange} />
                </Button>
              </Box>
              <Grid container spacing={2}>
                {media.map((m, idx) => (
                  <Grid item key={idx} xs={4}>
                    <Box sx={{ position: 'relative', border: primaryMedia === idx ? '2px solid #1976d2' : '1px solid #ccc', borderRadius: 2, p: 1, textAlign: 'center', width: 180, height: 140, display: 'flex', alignItems: 'start', justifyContent: 'start', bgcolor: '#fff' }}>
                      {m.type.startsWith('image') ? (
                        <img src={m.url} alt="media" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 4 }} />
                      ) : (
                        <video src={m.url} style={{ width: 120, height: 80, borderRadius: 4 }} controls />
                      )}
                      <IconButton
                        size="small"
                        color="error"
                        sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'white', boxShadow: 1, zIndex: 2 }}
                        onClick={() => setMedia(media.filter((_, i) => i !== idx))}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <Button variant={primaryMedia === idx ? 'contained' : 'outlined'} sx={{ position: 'absolute', left: '50%', bottom: 8, transform: 'translateX(-50%)', width: 140, fontSize: 12, zIndex: 1, whiteSpace: 'nowrap', px: 0 }} onClick={() => setPrimaryMedia(idx)}>
                        {primaryMedia === idx ? 'Primary' : 'Set as Primary'}
                      </Button>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              {imageError && <Typography color="error" align="center" sx={{ mt: 1 }}>{imageError}</Typography>}
            </Card>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} sx={{ color: '#666' }}>Cancel</Button>
            <Button onClick={handleSave} variant="contained" sx={{ bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>{editId ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </Dialog>
        <Dialog open={!!deleteProdId} onClose={() => setDeleteProdId(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Delete Product</DialogTitle>
          <DialogContent sx={{ bgcolor: 'background.paper' }}>
            <Typography>Do you want to delete?</Typography>
          </DialogContent>
          <DialogActions sx={{ bgcolor: 'background.paper' }}>
            <Button onClick={() => setDeleteProdId(null)} sx={{ color: '#666' }}>Cancel</Button>
            <Button color="error" variant="contained" onClick={() => handleDelete(deleteProdId)}>Delete</Button>
          </DialogActions>
        </Dialog>
        {!!viewProd && (
          <Dialog open={true} onClose={() => setViewProd(null)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>View Product</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Product Name: </Typography>
                <Typography variant="body1" component="span">{viewProd.name}</Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Description: </Typography>
                <Typography variant="body1" color="text.secondary" component="span">{viewProd.description}</Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Status: </Typography>
                <Typography variant="body1" component="span" sx={{ color: viewProd.enabled ? 'green' : 'red' }}>{viewProd.enabled ? 'Enabled' : 'Disabled'}</Typography>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                {viewProd.image ? (
                  <img
                    src={viewProd.image}
                    alt={viewProd.name}
                    style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4, cursor: 'pointer' }}
                  />
                ) : (
                  <span style={{ color: '#aaa' }}>No Image</span>
                )}
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewProd(null)}>Close</Button>
            </DialogActions>
          </Dialog>
        )}
      </Box>
    </Box>
  );
};

export default Products;
