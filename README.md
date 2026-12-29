# E-Commerce Admin Dashboard

A modern React-based admin dashboard for e-commerce management built with Material-UI and Vite.

## 🚀 Features

- **Authentication**: Login and registration system
- **Dashboard**: Overview with key metrics and statistics
- **Product Management**: Create, edit, delete, and manage products with detailed information
- **Category Management**: Organize products with categories
- **Order Management**: Track and manage customer orders
- **Customer Management**: View and manage customer information
- **Banner Management**: Upload and manage promotional banners
- **Settings**: Profile and password management
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Tech Stack

- **React 19** - Modern React with hooks
- **Material-UI (MUI)** - UI component library
- **React Router DOM** - Client-side routing
- **Vite** - Fast build tool and development server
- **TinyMCE** - Rich text editor for product descriptions

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd e-commerce
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/               # Page components
│   ├── auth/           # Authentication pages
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── dashboard/      # Dashboard and navigation
│   │   └── Dashboard.jsx
│   ├── products/       # Product management
│   │   └── Products.jsx
│   ├── categories/     # Category management
│   │   └── Categories.jsx
│   ├── orders/         # Order management
│   │   └── Orders.jsx
│   ├── customers/      # Customer management
│   │   └── Customers.jsx
│   ├── banners/        # Banner management
│   │   └── Banners.jsx
│   └── settings/       # Settings and profile
│       └── Settings.jsx
├── utils/              # Utility functions
├── App.jsx             # Main app component
└── main.jsx            # App entry point
```

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔧 Configuration

### Vite Configuration
The project uses Vite for fast development and building. Configuration is in `vite.config.js`.

### ESLint Configuration
ESLint is configured for code quality and consistency. Configuration is in `eslint.config.js`.

## 📱 Features Overview

### Authentication
- Email validation
- Password visibility toggle
- Form validation
- Responsive design

### Dashboard
- Key metrics display
- Navigation sidebar
- Logout functionality
- Active page highlighting

### Product Management
- Create, edit, delete products
- Image upload with drag & drop
- Rich product information (SKU, brand, category, pricing, inventory)
- Search functionality
- Status toggle (enabled/disabled)

### Category Management
- Create, edit, delete categories
- Image upload
- Status management
- Search functionality

### Banner Management
- Upload multiple banners
- Drag & drop interface
- File size validation
- Preview functionality

### Settings
- Profile information update
- Password change
- Form validation

## 🎨 UI/UX Features

- **Material Design**: Consistent with Google's Material Design principles
- **Responsive Layout**: Adapts to different screen sizes
- **Dark/Light Theme Support**: Built-in theme switching capability
- **Accessibility**: Keyboard navigation and screen reader support
- **Loading States**: Smooth loading indicators
- **Error Handling**: User-friendly error messages

## 🔒 Security Features

- Form validation
- File upload restrictions
- XSS protection
- Secure routing

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Note**: This is a frontend-only application. For a complete e-commerce solution, you'll need to integrate with a backend API for data persistence and business logic.
