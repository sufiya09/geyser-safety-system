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
  Paper
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '@mui/icons-material/Category';
import { initialCategories } from '../../utils/constants';

const Categories = () => {
  const [fullImage, setFullImage] = useState(null);
  const [deleteCatId, setDeleteCatId] = useState(null);
  const [viewCat, setViewCat] = useState(null);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState('');
  const [categories, setCategories] = useState(initialCategories);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', enabled: true });
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const handleOpen = (cat = null) => {
    setViewCat(null); // Always close view dialog when opening edit/create
    if (cat) {
      setEditId(cat.id);
      setForm({ name: cat.name, description: cat.description, enabled: cat.enabled });
      setImage(cat.image || null);
    } else {
      setEditId(null);
      setForm({ name: '', description: '', enabled: true });
      setImage(null);
    }
    setError('');
    setImageError('');
    setOpen(true);
  };

  const handleClose = () => {
  setOpen(false);
  setEditId(null);
  setForm({ name: '', description: '', enabled: true });
  setImage(null);
  setError('');
  setImageError('');
  setViewCat(null); // Always close view dialog when closing edit/create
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

  const handleSave = () => {
    if (!form.name.trim()) {
      setError('Name is required');
      return;
    }
    if (imageError) {
      return;
    }
    if (editId) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editId ? { ...cat, ...form, image } : cat
        )
      );
    } else {
      setCategories((prev) => [
        ...prev,
        { id: Date.now(), ...form, image }
      ]);
    }
    handleClose();
  };

  const handleDelete = (id) => {
  setCategories((prev) => prev.filter((cat) => cat.id !== id));
  setDeleteCatId(null);
  };



  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(search.toLowerCase()) ||
    cat.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', display: 'flex' }}>
      <Box sx={{ flex: 1, px: 4, py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight={700}>Categories</Typography>
          <Button variant="contained" onClick={() => handleOpen()} startIcon={<CategoryIcon />} sx={{ bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>Create Category</Button>
        </Box>
        <TextField
          label="Search Categories"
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
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Category Name</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Description</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Image</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Status</th>
                <th style={{ padding: '12px 0', borderBottom: '2px solid #e0e0e0', textAlign: 'center', color: '#555', position: 'sticky', top: 0, background: '#f0f0f0', zIndex: 3 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map(cat => (
                <tr key={cat.id}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{cat.name}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>{cat.description}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                    {cat.image ? <img src={cat.image} alt={cat.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} /> : <span style={{ color: '#aaa' }}>No Image</span>}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                    <span style={{ color: cat.enabled ? 'green' : 'red', fontWeight: 600 }}>{cat.enabled ? 'Enabled' : 'Disabled'}</span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                    <IconButton size="small" sx={{ color: '#CD8429' }} onClick={() => {
                      setViewCat(null);
                      handleOpen(cat);
                    }}><EditIcon /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteCatId(cat.id)}><DeleteIcon /></IconButton>
                  </td>
                </tr>
              ))}
              {filteredCategories.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>No categories found.</td></tr>
              )}
            </tbody>
          </table>
        </Paper>
        {/* Dialogs rendered outside table for reliable visibility */}
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Category' : 'Create Category'}</DialogTitle>
          <DialogContent>
            <TextField
              label="Name"
              placeholder="Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
              error={!!error}
              helperText={error}
            />
            <TextField
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              fullWidth
              margin="normal"
              multiline
              minRows={3}
              inputProps={{ maxLength: 150 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {form.description.length}/150
              </Typography>
            </Box>
            <Box sx={{ mt: 2 }}>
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
                  handleChange({ target: { name: 'image', files } });
                }}
              >
                <Box sx={{ mb: 2 }}>
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="8" rx="2" fill="#b0b8c1"/><rect x="8" y="4" width="8" height="4" rx="1" fill="#b0b8c1"/></svg>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>Drag and drop your file here</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>or</Typography>
                <Button variant="outlined" component="label" sx={{ mb: 2, borderColor: '#CD8429', color: '#CD8429', '&:hover': { borderColor: '#B67324', backgroundColor: 'rgba(205, 132, 41, 0.1)' } }}>
                  Browse files
                  <input type="file" accept="image/*" name="image" hidden onChange={handleChange} />
                </Button>
              </Box>
              {image && (
                <Box sx={{ mt: 1, display: 'flex', justifyContent: 'center', position: 'relative', width: 120, height: 80 }}>
                  <img src={image} alt="Category" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 4, border: '2px solid #ccc' }} />
                  <IconButton
                    size="small"
                    color="error"
                    sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'white', boxShadow: 1 }}
                    onClick={() => setImage(null)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              )}
              {imageError && <Typography color="error" align="center" sx={{ mt: 1 }}>{imageError}</Typography>}
              <Typography variant="caption" color="warning.main" align="center" sx={{ display: 'block', mt: 1 }}>
                Note: Image size should not exceed 2 MB.
              </Typography>
            </Box>
            <FormControlLabel
              control={<Switch checked={form.enabled} name="enabled" onChange={handleChange} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#CD8429' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#CD8429' } }} />}
              label="Enable Flag"
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} sx={{ color: '#666' }}>Cancel</Button>
            <Button onClick={() => {
              if (!form.name.trim()) {
                setError('Name is required');
              } else {
                setError('');
                handleSave();
              }
            }} variant="contained" sx={{ bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>{editId ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </Dialog>
        <Dialog open={!!deleteCatId} onClose={() => setDeleteCatId(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Delete Category</DialogTitle>
          <DialogContent sx={{ bgcolor: 'background.paper' }}>
            <Typography>Do you want to delete?</Typography>
          </DialogContent>
          <DialogActions sx={{ bgcolor: 'background.paper' }}>
            <Button onClick={() => setDeleteCatId(null)} sx={{ color: '#666' }}>Cancel</Button>
            <Button color="error" variant="contained" onClick={() => handleDelete(deleteCatId)}>Delete</Button>
          </DialogActions>
        </Dialog>
        {!!viewCat && (
          <Dialog open={true} onClose={() => setViewCat(null)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>View Category</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Category Name: </Typography>
                <Typography variant="body1" component="span">{viewCat.name}</Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Description: </Typography>
                <Typography variant="body1" color="text.secondary" component="span">{viewCat.description}</Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body1" fontWeight={700} component="span">Status: </Typography>
                <Typography variant="body1" component="span" sx={{ color: viewCat.enabled ? 'green' : 'red' }}>{viewCat.enabled ? 'Enabled' : 'Disabled'}</Typography>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                {viewCat.image ? (
                  <img
                    src={viewCat.image}
                    alt={viewCat.name}
                    style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4, cursor: 'pointer' }}
                    onClick={() => setFullImage(viewCat.image)}
                  />
                ) : (
                  <span style={{ color: '#aaa' }}>No Image</span>
                )}
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewCat(null)} sx={{ color: '#666' }}>Close</Button>
            </DialogActions>
          </Dialog>
        )}
        <Dialog open={!!fullImage} onClose={() => setFullImage(null)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Category Image</DialogTitle>
          <DialogContent>
            {fullImage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
                <img src={fullImage} alt="Category Full" style={{ maxWidth: '100%', maxHeight: 400, borderRadius: 8 }} />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFullImage(null)} sx={{ color: '#666' }}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default Categories;
