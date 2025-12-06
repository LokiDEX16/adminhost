# The House of Clarence - Admin Dashboard

A modern React admin dashboard for managing The House of Clarence e-commerce orders, products, and analytics.

## Features

- 🛍️ **Products Management** - Add, edit, and manage products
- 📦 **Orders Management** - Track and update order statuses
- 📊 **Analytics Dashboard** - View sales and performance metrics
- 🔐 **Authentication** - Secure login system
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Lucide React
- **State Management**: Zustand
- **Forms**: React Hook Form, Zod
- **UI Components**: Custom components with class-variance-authority
- **Backend**: Supabase (Authentication, Database)
- **Toast Notifications**: React Hot Toast
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/LokiDEX16/adminhost.git
cd adminhost
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Add your Supabase URL and Anon Key

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:3000`

## Environment Variables

Create a `.env` file in the root directory and add:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SUPABASE_PROJECT_ID=your_supabase_project_id
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:css` - Run Stylelint

## Deployment

### Vercel

This project is configured for easy deployment to Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy!

### Environment Variables on Vercel

Make sure to set these environment variables in your Vercel project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SUPABASE_PROJECT_ID`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.tsx      # Main layout component
│   └── ui/             # UI components (Badge, Card)
├── lib/
│   └── supabase.ts     # Supabase configuration and operations
├── pages/              # Page components
│   ├── Dashboard.tsx
│   ├── Login.tsx
│   ├── Orders.tsx
│   └── Products.tsx
├── store/              # State management
│   └── authStore.ts    # Authentication store
├── App.tsx             # Main App component
├── main.tsx            # Application entry point
└── index.css          # Global styles
```

## Troubleshooting

### Blank Page on Production

If you see a blank page when deploying:

1. Check browser console for errors
2. Verify environment variables are set correctly
3. Ensure Supabase project is properly configured
4. Check network tab for failed requests

### Common Issues

- **CORS Errors**: Ensure your Supabase project allows your domain
- **Authentication Issues**: Verify your API keys are correct
- **Build Errors**: Run `npm run build` locally to test

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support and questions:
- Check the browser console for error messages
- Verify your Supabase configuration
- Ensure all environment variables are set correctly