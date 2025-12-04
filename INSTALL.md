# Installation Guide

This document provides step-by-step instructions to get your admin dashboard running.

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

## Quick Start

### 1. Install Dependencies

Run the following command to install all required packages:

```bash
npm install
```

This will install:
- React and React DOM
- React Router for navigation
- Lucide React for icons ✨
- Recharts for data visualization
- TailwindCSS for styling
- Supabase client for database operations
- React Hook Form for form management
- And many more...

### 2. Environment Setup

Copy the environment variables file:

```bash
cp .env.example .env.local
```

Add your Supabase credentials to `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

### 3. Start Development Server

```bash
npm run dev
```

The application will start on `http://localhost:3000`

## Troubleshooting

### Missing lucide-react Module

If you see the error: "Cannot find module 'lucide-react'"

**Solution**: Run `npm install` to install all dependencies including lucide-react.

### TypeScript Errors

If you encounter TypeScript compilation errors:

1. Ensure all dependencies are installed: `npm install`
2. Restart your TypeScript server (in VS Code: Ctrl+Shift+P → "TypeScript: Restart TS Server")
3. Check that your Node.js version is 16 or higher

### Supabase Connection Issues

1. Verify your Supabase credentials in `.env.local`
2. Ensure your Supabase project has the required tables (products, orders)
3. Check that your Supabase project has Row Level Security (RLS) configured properly

## Database Setup

Ensure your Supabase database has these tables:

```sql
-- Products Table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  stock INTEGER DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  category_id INTEGER,
  image_url TEXT,
  material VARCHAR(100),
  customizable BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders Table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address TEXT NOT NULL,
  notes TEXT,
  sample_images TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Production Build

To build for production:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Need Help?

Check the main [README.md](README.md) for comprehensive documentation, or create an issue if you encounter problems.