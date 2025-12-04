# The House of Clarence - Admin Dashboard

A modern, interactive admin dashboard for The House of Clarence e-commerce brand, built with React, Vite, and Supabase.

## Features

### 🛍️ Product Management
- **CRUD Operations**: Full Create, Read, Update, Delete functionality for products
- **Real-time Updates**: Live data synchronization using Supabase channels
- **Image Upload**: Support for product images
- **Stock Management**: Track inventory levels with low stock alerts
- **Search & Filter**: Find products quickly by name or description

### 📦 Order Management
- **Order Overview**: View all orders with key information at a glance
- **Status Tracking**: Update order status (Pending → In Production → Completed → Shipped)
- **Customer Details**: Access customer information and shipping addresses
- **Search & Filter**: Filter orders by status and search by customer name/email
- **Order Details**: Modal view with complete order information including sample images

### 📊 Analytics Dashboard
- **Key Metrics**: Total orders, revenue, pending orders, and low stock products
- **Monthly Revenue Graph**: Visual representation of revenue trends
- **Order Status Breakdown**: Pie chart showing distribution of order statuses
- **Real-time Data**: Live updates as orders and products change

### 🎨 UI/UX Features
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern Interface**: Clean, professional design with intuitive navigation
- **Dark/Light Mode**: Toggle between themes
- **Toast Notifications**: User-friendly feedback for actions
- **Loading States**: Smooth loading animations

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript
- **Styling**: TailwindCSS with custom components
- **Charts**: Recharts for beautiful data visualization
- **Icons**: Lucide React for consistent, modern icons
- **Forms**: React Hook Form with Zod validation
- **State Management**: Zustand
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime

## Installation & Setup

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd the-house-of-clarence-admin
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
1. Copy the `.env.example` file to `.env.local`:
```bash
cp .env.example .env.local
```

2. Add your Supabase credentials to `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

### 4. Database Setup
Ensure your Supabase database has the following tables:

#### Products Table
```sql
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
```

#### Orders Table
```sql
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

### 5. Start the Development Server
```bash
npm run dev
```

The application will start on `http://localhost:3000`

## Usage

### Authentication
1. Navigate to the login page
2. Use your Supabase credentials to sign in
3. You'll be redirected to the dashboard

### Product Management
- **Add Product**: Click "Add Product" to create new products
- **Edit Product**: Use the edit button in the products table
- **Delete Product**: Use the delete button (with confirmation)
- **Search**: Use the search bar to find specific products
- **Image Upload**: Upload product images through the product form

### Order Management
- **View Orders**: See all orders in the Orders section
- **Filter by Status**: Use the dropdown to filter orders
- **Search Orders**: Search by customer name or email
- **Update Status**: Change order status directly from the table
- **View Details**: Click "View" for complete order information

### Analytics
- **Dashboard**: View key metrics and charts
- **Real-time Updates**: Charts update automatically as data changes
- **Quick Actions**: Access main features from the dashboard

## Database Integration

The dashboard connects to your Supabase database using the provided credentials. All CRUD operations are performed directly on your database tables.

### Real-time Features
Supabase Realtime ensures that:
- Product changes are reflected immediately across all admin sessions
- Order status updates appear in real-time
- Dashboard metrics update automatically

## Security

- **Authentication**: Protected routes require admin login
- **Environment Variables**: Sensitive data stored securely
- **Supabase Auth**: Industry-standard authentication
- **Route Protection**: Admin-only access to sensitive areas

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions:
1. Check the Supabase documentation
2. Review the code comments
3. Create an issue in the repository

## Notes

- This dashboard requires a Supabase account and properly configured database
- Ensure your Supabase project has the necessary tables and permissions
- Real-time features require Supabase Realtime to be enabled
- Image uploads require Supabase Storage to be configured