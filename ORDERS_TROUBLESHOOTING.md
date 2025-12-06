# 🔧 Orders Not Fetching - Complete Fix Guide

## Problem Description
Orders are not being fetched properly from the Supabase `orders` table.

## Common Causes & Solutions

### 1. ⚠️ Row Level Security (RLS) Issue (Most Common)

**Symptoms:**
- Orders table appears empty in the admin dashboard
- Console shows "0 orders" or error message
- Supabase query returns empty array or permission error

**Solution:**
Run the SQL script in Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Open `SUPABASE_RLS_FIX.sql` 
4. Run the entire script

**Quick Fix (Development Only):**
```sql
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
```

**Production Fix (Recommended):**
```sql
-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read orders
CREATE POLICY "Enable read access for authenticated users" 
ON orders FOR SELECT 
TO authenticated
USING (true);

-- Allow authenticated users to update orders
CREATE POLICY "Enable update for authenticated users" 
ON orders FOR UPDATE 
TO authenticated
USING (true);
```

---

### 2. 🔑 Authentication Issue

**Symptoms:**
- "Permission denied" errors
- "JWT expired" errors
- Getting logged out automatically

**Solution:**
Verify you're logged in:
```javascript
// In browser console
const { data } = await supabase.auth.getSession()
console.log('Session:', data.session)
```

If no session, log in again through the admin panel.

---

### 3. 📊 Empty Table

**Check if table has data:**
```sql
SELECT COUNT(*) FROM orders;
```

**If empty, add test data:**
```sql
INSERT INTO orders (
  user_id,
  total_amount,
  status,
  full_name,
  email,
  phone,
  address,
  notes,
  created_at,
  updated_at
) VALUES (
  NULL,
  99.99,
  'Pending',
  'John Doe',
  'john@example.com',
  '+1234567890',
  '123 Main St, City, Country',
  'Test order',
  NOW(),
  NOW()
);
```

---

### 4. 🔌 API Connection Issue

**Check Supabase connection:**

Open browser console on the Orders page and look for:
```
🔍 Fetching orders from Supabase...
📊 Supabase URL: https://yzoaemxyjcdddjnwxmzv.supabase.co
🔑 Has Anon Key: true
📦 Orders fetch result: { data: [...], error: null, count: X }
```

**If error appears:**
- Check `.env` file has correct credentials
- Verify Supabase project is active
- Check network connection

---

### 5. 🏗️ Table Structure Issue

**Verify table columns:**
```sql
SELECT column_name, data_type 
FROM information_schema.columns
WHERE table_name = 'orders'
ORDER BY ordinal_position;
```

**Required columns:**
- id (integer)
- user_id (text/uuid, nullable)
- total_amount (numeric/decimal)
- status (text)
- full_name (text)
- email (text)
- phone (text)
- address (text)
- notes (text, nullable)
- sample_images (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)

---

## Step-by-Step Debugging

### Step 1: Open Browser Console
1. Go to Orders page
2. Press F12 (or Cmd+Option+I on Mac)
3. Check Console tab

### Step 2: Look for Error Messages
Check for:
- ❌ Red error messages
- 🔍 "Fetching orders..." message
- 📦 "Orders fetch result" with data or error

### Step 3: Check Network Tab
1. Go to Network tab
2. Filter by "orders"
3. Look for failed requests (red status)
4. Click on failed request to see error details

### Step 4: Check Supabase Dashboard
1. Go to Table Editor
2. Select "orders" table
3. Verify data exists
4. Check RLS settings (should show policies)

---

## Common Error Messages & Fixes

### Error: "new row violates row-level security policy"
**Fix:** Run RLS policy creation script (see above)

### Error: "permission denied for table orders"
**Fix:** Check authentication or disable RLS temporarily

### Error: "relation 'orders' does not exist"
**Fix:** Create the orders table in Supabase

### Error: "column does not exist"
**Fix:** Add missing columns to orders table

---

## Testing After Fix

### Test 1: Manual Query
Run in Supabase SQL Editor:
```sql
SELECT * FROM orders LIMIT 10;
```

### Test 2: Console Test
In browser console:
```javascript
const { data, error } = await supabase
  .from('orders')
  .select('*')
  .order('created_at', { ascending: false })

console.log('Data:', data)
console.log('Error:', error)
```

### Test 3: Refresh Orders Page
1. Navigate to Orders page
2. Check console for successful fetch
3. Verify orders display in table

---

## Create Orders Table (If Missing)

If the orders table doesn't exist, run this:

```sql
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  notes TEXT,
  sample_images TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Enable read for authenticated users"
ON orders FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable update for authenticated users"
ON orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable insert for all users"
ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
```

---

## Verification Checklist

- [ ] Orders table exists in Supabase
- [ ] Table has all required columns
- [ ] RLS is configured (or disabled for testing)
- [ ] Supabase credentials are correct in `.env`
- [ ] You are logged into the admin panel
- [ ] Browser console shows successful fetch
- [ ] No red errors in console
- [ ] Orders display on the page

---

## Still Not Working?

1. **Check Console Logs:**
   Look for the detailed emoji logs (🔍, 📦, ❌)

2. **Copy Error Message:**
   Take screenshot or copy the exact error

3. **Check Supabase Dashboard:**
   - Table Editor → orders → verify data
   - Authentication → Users → verify logged in
   - Database → Replication → check RLS policies

4. **Test Credentials:**
   ```javascript
   console.log('URL:', import.meta.env.VITE_SUPABASE_URL)
   console.log('Key exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY)
   ```

5. **Try Different Browser:**
   Sometimes cache causes issues

---

## Quick Fixes Summary

```bash
# 1. Restart dev server
npm run dev

# 2. Clear browser cache
# Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

# 3. Check Supabase status
# Go to https://status.supabase.com/
```

**Most Common Fix:**
Run the RLS policy script in Supabase SQL Editor!

---

## Need More Help?

Provide these details:
1. Console error messages (screenshot)
2. Network tab showing failed request
3. Supabase table structure (column names and types)
4. RLS policy settings in Supabase
5. Whether you can see orders in Supabase Table Editor
