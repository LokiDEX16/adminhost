# 🚀 ULTRA-QUICK ADMIN SETUP (2 Minutes)

## The Change:
Orders are now only visible to users with `admin = true` in the `profiles` table.

---

## ⚡ Setup in 3 Steps:

### Step 1: Open Supabase SQL Editor
Go to: **Supabase Dashboard → SQL Editor → New Query**

### Step 2: Copy & Paste This Entire Script

```sql
-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create admin check function
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND admin = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Set up RLS policies on orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;

CREATE POLICY "Admins can view all orders"
ON orders FOR SELECT TO authenticated USING (is_admin());

CREATE POLICY "Admins can update all orders"
ON orders FOR UPDATE TO authenticated 
USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Anyone can insert orders"
ON orders FOR INSERT TO authenticated, anon WITH CHECK (true);

-- Create profiles for all users
INSERT INTO profiles (id, email, admin, full_name)
SELECT 
  id, email, false,
  COALESCE(raw_user_meta_data->>'full_name', email)
FROM auth.users
WHERE NOT EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.users.id);

-- Profiles RLS
CREATE POLICY IF NOT EXISTS "Users can read profiles"
ON profiles FOR SELECT TO authenticated 
USING (auth.uid() = id OR is_admin());
```

### Step 3: Make YOUR User Admin

**Replace `YOUR_EMAIL@EXAMPLE.COM` with your actual email:**

```sql
INSERT INTO profiles (id, email, admin)
SELECT id, email, true FROM auth.users 
WHERE email = 'YOUR_EMAIL@EXAMPLE.COM'
ON CONFLICT (id) DO UPDATE SET admin = true;
```

Click **RUN** (or press Ctrl+Enter)

---

## ✅ Verify It Worked

Run this query:
```sql
SELECT email, admin FROM profiles WHERE admin = true;
```

You should see your email with `admin = true`

---

## 🔍 Quick Test

```sql
-- Check if you're admin (should return true)
SELECT is_admin();

-- Try to fetch orders (should work)
SELECT COUNT(*) FROM orders;
```

---

## 🎯 Done!

Now:
1. Go back to your admin dashboard
2. Log out and log in again
3. Navigate to Orders page
4. You should see all orders!

---

## 🆘 Still Not Working?

### Problem: Can't see orders after login

**Solution 1: Check if you're admin**
```sql
SELECT * FROM profiles WHERE id = auth.uid();
```

If `admin` is `false` or row doesn't exist:

```sql
-- Force set yourself as admin (use YOUR email)
UPDATE profiles SET admin = true 
WHERE email = 'YOUR_EMAIL@EXAMPLE.COM';
```

**Solution 2: Create profile if missing**
```sql
INSERT INTO profiles (id, email, admin)
SELECT auth.uid(), email, true 
FROM auth.users 
WHERE id = auth.uid()
ON CONFLICT (id) DO UPDATE SET admin = true;
```

**Solution 3: Log out and log back in**
Sometimes the session needs to refresh.

---

## 📋 Managing Other Admins

### Make someone else admin:
```sql
UPDATE profiles SET admin = true 
WHERE email = 'other-user@example.com';
```

### Remove admin access:
```sql
UPDATE profiles SET admin = false 
WHERE email = 'user@example.com';
```

### List all admins:
```sql
SELECT email, full_name, admin 
FROM profiles 
WHERE admin = true;
```

---

## 🎉 That's It!

You now have admin-based access control for orders!

**Key Points:**
- ✅ Only users with `admin = true` can view/edit orders
- ✅ Anyone can still place orders (customers)
- ✅ Easy to add/remove admins via SQL or future UI
- ✅ Secure and scalable

---

## 📁 Full Scripts Available:

- **QUICK_ADMIN_SETUP.sql** - Complete automated setup
- **SUPABASE_ADMIN_RLS_FIX.sql** - Detailed setup with all features
- **ADMIN_ACCESS_GUIDE.md** - Comprehensive guide with troubleshooting

**For most cases, just use the 3-step setup above! 🚀**
