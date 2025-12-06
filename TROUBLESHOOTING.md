# Troubleshooting White Screen Issue

## Fixed Issues:
1. ✅ Added missing script tag in index.html
2. ✅ Added ErrorBoundary component for better error handling
3. ✅ Added startup verification script
4. ✅ Added console logging throughout the app
5. ✅ Fixed duplicate CSS classes in Products.tsx and Orders.tsx
6. ✅ Added padding to Layout main content area

## Steps to Debug White Screen:

### 1. Run the Development Server
```bash
npm run dev
```

### 2. Open Browser Developer Console
- Press `F12` or `Ctrl+Shift+I` (Windows/Linux)
- Press `Cmd+Option+I` (Mac)

### 3. Check Console for Errors
Look for any red error messages. The startup script should show:
```
🚀 Application Starting...
Environment Check:
- Node Environment: development
- Supabase URL: ✅ Set
- Supabase Key: ✅ Set
```

### 4. Check Network Tab
- Look for any failed requests (red status codes)
- Verify all assets are loading (CSS, JS files)

### 5. Common Issues and Solutions:

#### Issue: "Cannot find module" errors
**Solution:** Run `npm install` to reinstall dependencies

#### Issue: CSS not loading
**Solution:** Check if Tailwind is properly configured:
```bash
npm run dev
```
Should compile CSS without errors

#### Issue: Port already in use
**Solution:** 
```bash
# Kill process on port 3000
npx kill-port 3000
# Or use a different port
npm run dev -- --port 3001
```

#### Issue: Environment variables not loading
**Solution:** 
1. Verify `.env` file exists in root directory
2. Restart development server after changing `.env`
3. Variables must start with `VITE_`

#### Issue: Supabase connection errors
**Solution:**
1. Check Supabase credentials in `.env`
2. Verify Supabase project is active
3. Check network connection

### 6. Test Basic Rendering
Navigate to `http://localhost:3000/test` to see if the SimpleTest component renders.

### 7. Clear Browser Cache
Sometimes cached files cause issues:
- Hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
- Or clear cache in browser settings

### 8. Check Build Errors
```bash
npm run build
```
Should complete without TypeScript errors

## What to Look For in Console:

### Good Signs:
- ✅ "Application Starting..."
- ✅ "Main.tsx: Starting to render application..."
- ✅ "App component: Initializing..."
- ✅ All environment variables show as "✅ Set"

### Bad Signs:
- ❌ Any red error messages
- ❌ "Missing Supabase environment variables"
- ❌ Module not found errors
- ❌ Syntax errors

## Quick Test Commands:

```bash
# 1. Clean install
rm -rf node_modules package-lock.json
npm install

# 2. Run dev server
npm run dev

# 3. In another terminal, check if it builds
npm run build
```

## Still Having Issues?

1. Copy the exact error message from console
2. Check the Network tab for failed requests
3. Verify all files are saved
4. Try running: `npm run lint` to check for code issues

## Environment Variables Check:

Your `.env` should have:
```
VITE_SUPABASE_URL=https://yzoaemxyjcdddjnwxmzv.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_SUPABASE_PROJECT_ID=yzoaemxyjcdddjnwxmzv
```

## Contact Support:
If none of these steps work, provide:
1. Full console error messages
2. Network tab screenshots
3. Output of `npm run build`
4. Node version: `node --version`
5. NPM version: `npm --version`
