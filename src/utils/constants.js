// Shared constants and initial data for the e-commerce application

export const initialCategories = [
  { id: 1, name: 'Grocery', description: 'Daily grocery items', enabled: true },
  { id: 2, name: 'Electronics', description: 'Electronic gadgets', enabled: true },
  { id: 3, name: 'Fashion', description: 'Clothing and accessories', enabled: false },
];

export const initialProducts = [
  { id: 1, name: 'iPhone 15', description: 'Latest Apple smartphone', enabled: true },
  { id: 2, name: 'Samsung TV', description: 'Smart LED TV', enabled: true },
  { id: 3, name: 'Nike Shoes', description: 'Running shoes', enabled: false },
];

// Standard options for product forms
export const packSizeOptions = ['100g', '250g', '500g', '1kg', '200ml', '500ml', '1L', '2L', '1 pc', '2 pcs', '6 pcs', '12 pcs', '24 pcs'];
export const unitOptions = ['Piece', 'Kg', 'Gram', 'Litre', 'ml', 'Set', 'Box'];
export const packagingTypeOptions = ['Box', 'Packet', 'Bottle', 'Bag', 'Can', 'Jar', 'Tube'];
export const variantsOptions = ['None', 'Color', 'Size', 'Flavor', 'Material'];

// File upload limits
export const MAX_BANNERS = 6;
export const MAX_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_MB = 2;
