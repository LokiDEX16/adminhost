# 🔐 Admin-Based Orders Access - Complete Setup Guide

## Overview
Orders are now restricted to users with `admin = true` in the `profiles` table.

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" → "New Query"

### Step 2: Run the Admin RLS Script
Copy and paste the entire content of `SUPABASE_ADMIN_RLS_FIX.sql` and run it.

### Step 3: Set Your User as Admin
In the SQL Editor, run:

```sql
-- Replace with YOUR email
INSERT INTO profiles (id, email, admin)
SELECT 
  id, 
  email, 
  true
FROM auth.users 
WHERE email = 'your-email@example.com'
ON CONFLICT (id) 
DO UPDATE SET 
  admin = true,
  updated_at = NOW();
```

**OR if you're already logged in:**
```sql
INSERT INTO profiles (id, email, admin)
SELECT 
  auth.uid(),
  (SELECT email FROM auth.users WHERE id = auth.uid()),
  true
ON CONFLICT (id) 
DO UPDATE SET 
  admin = true,
  updated_at = NOW();
```

---

## 🏗️ What This Creates:

### 1. Profiles Table
```
profiles
├── id (UUID) - Links to auth.users
├── email (TEXT)
├── full_name (TEXT)
├── admin (BOOLEAN) - Controls order access
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

### 2. Admin Check Function
```sql
is_admin() → Returns true if current user has admin=true
```

### 3. RLS Policies on Orders
- ✅ **SELECT**: Only admins can view orders
- ✅ **UPDATE**: Only admins can update orders
- ✅ **DELETE**: Only admins can delete orders
- ✅ **INSERT**: Anyone can create orders (for customer forms)

---

## 🧪 Verification

### Check if you're admin:
```sql
SELECT is_admin() as am_i_admin;
-- Should return: true
```

### View your profile:
```sql
SELECT id, email, admin, full_name
FROM profiles
WHERE id = auth.uid();
```

### Test orders access:
```sql
SELECT * FROM orders LIMIT 5;
-- Should work if you're admin
```

### List all admins:
```sql
SELECT email, full_name, admin 
FROM profiles 
WHERE admin = true;
```

---

## 👥 Managing Admins

### Make Someone Admin (from SQL):
```sql
-- Method 1: Using email
INSERT INTO profiles (id, email, admin)
SELECT id, email, true
FROM auth.users
WHERE email = 'user@example.com'
ON CONFLICT (id) DO UPDATE SET admin = true;

-- Method 2: Using the helper function (if you're already admin)
SELECT make_admin('user@example.com');
```

### Remove Admin Access:
```sql
-- Method 1: Direct update
UPDATE profiles 
SET admin = false 
WHERE email = 'user@example.com';

-- Method 2: Using helper function
SELECT revoke_admin('user@example.com');
```

### Create Admin via Supabase Dashboard:
1. Go to Authentication → Users
2. Find or create the user
3. Copy their UUID
4. Go to Table Editor → profiles
5. Add row: `id = UUID`, `admin = true`, `email = user@example.com`

---

## 🔍 Troubleshooting

### Issue: "Cannot see orders after logging in"

**Check 1: Are you admin?**
```sql
SELECT is_admin();
```

**Check 2: Does your profile exist?**
```sql
SELECT * FROM profiles WHERE id = auth.uid();
```

**Check 3: Is admin set to true?**
```sql
SELECT admin FROM profiles WHERE id = auth.uid();
```

**Fix: Make yourself admin**
```sql
INSERT INTO profiles (id, email, admin)
SELECT auth.uid(), email, true
FROM auth.users
WHERE id = auth.uid()
ON CONFLICT (id) DO UPDATE SET admin = true;
```

---

### Issue: "Profile doesn't exist"

**Create profile and set as admin:**
```sql
INSERT INTO profiles (id, email, admin, full_name)
SELECT 
  id, 
  email, 
  true,
  COALESCE(raw_user_meta_data->>'full_name', email)
FROM auth.users 
WHERE id = auth.uid();
```

---

### Issue: "Error: is_admin() function doesn't exist"

**Recreate the function:**
```sql
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE id = auth.uid() 
    AND admin = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 📊 Database Structure

### Before (No Admin Control):
```
auth.users → Can access orders directly
```

### After (Admin Control):
```
auth.users → profiles (admin=true) → Can access orders
           → profiles (admin=false) → CANNOT access orders
```

---

## 🎯 Testing Workflow

### 1. Create Test User
```sql
-- In Supabase Dashboard: Authentication → Users → Add User
-- Email: test@example.com
-- Password: TestPassword123
```

### 2. Make Them Admin
```sql
INSERT INTO profiles (id, email, admin)
SELECT id, email, true
FROM auth.users
WHERE email = 'test@example.com'
ON CONFLICT (id) DO UPDATE SET admin = true;
```

### 3. Login and Test
1. Login with test@example.com
2. Navigate to Orders page
3. Should see all orders

### 4. Test Non-Admin
1. Create another user (non-admin)
2. Login with that user
3. Should NOT see orders (or get permission error)

---

## 🛡️ Security Features

### ✅ Pros of this approach:
- Only admins can view sensitive order data
- Easy to grant/revoke admin access
- Customers can still place orders (insert)
- Admins cannot promote themselves (requires existing admin)
- Profile-based access is more flexible than role-based

### ⚠️ Considerations:
- First admin must be set manually via SQL
- Profiles table must be maintained
- Admin status is boolean (not role hierarchy)

---

## 🔄 Automatic Profile Creation (Optional)

To auto-create profiles when users sign up:

### 1. Create Trigger Function:
```sql
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, admin, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    false, -- Default to non-admin
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2. Create Trigger:
```sql
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_profile_for_user();
```

Now every new user automatically gets a profile with `admin = false`.

---

## 📝 Admin Management UI (Future Enhancement)

You can add an admin management page to your dashboard:

```typescript
// Example component for managing admins
interface AdminUser {
  id: string
  email: string
  admin: boolean
  full_name: string
}

// Fetch all users with profiles
const { data } = await supabase
  .from('profiles')
  .select('id, email, admin, full_name')
  .order('created_at', { ascending: false })

// Toggle admin status
const toggleAdmin = async (userId: string, makeAdmin: boolean) => {
  await supabase
    .from('profiles')
    .update({ admin: makeAdmin })
    .eq('id', userId)
}
```

---

## ✅ Verification Checklist

After setup:

- [ ] Profiles table exists with admin column
- [ ] is_admin() function exists
- [ ] RLS policies on orders table use is_admin()
- [ ] You have at least one admin user
- [ ] You can login as admin and see orders
- [ ] Non-admin users cannot see orders
- [ ] Customers can still place orders (insert works)

---

## 🆘 Quick Commands Reference

```sql
-- Check if I'm admin
SELECT is_admin();

-- Make myself admin (if logged in)
INSERT INTO profiles (id, email, admin)
SELECT auth.uid(), email, true FROM auth.users WHERE id = auth.uid()
ON CONFLICT (id) DO UPDATE SET admin = true;

-- List all admins
SELECT email, admin FROM profiles WHERE admin = true;

-- Make user admin by email
UPDATE profiles SET admin = true WHERE email = 'user@example.com';

-- Remove admin
UPDATE profiles SET admin = false WHERE email = 'user@example.com';

-- Test orders access
SELECT COUNT(*) FROM orders;
```

---

## 📚 Files Reference

- **SUPABASE_ADMIN_RLS_FIX.sql** - Complete setup script (run this first)
- **This file** - Setup and management guide
- **ORDERS_QUICK_FIX.md** - Quick reference (now outdated, use new script)

---

**Run `SUPABASE_ADMIN_RLS_FIX.sql` and set yourself as admin. That's it! 🎉**
