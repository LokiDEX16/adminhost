-- ============================================
-- QUICK SETUP FOR admin@admin.com
-- ============================================
-- Run this entire script in Supabase SQL Editor
-- This is customized specifically for admin@admin.com

-- ============================================
-- 1. CREATE PROFILES TABLE (if not exists)
-- ============================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. CREATE ADMIN CHECK FUNCTION
-- ============================================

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

-- ============================================
-- 3. SET UP RLS POLICIES ON ORDERS
-- ============================================

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
DROP POLICY IF EXISTS "Admins can delete all orders" ON orders;
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;

-- Create new admin-only policies
CREATE POLICY "Admins can view all orders"
ON orders FOR SELECT
TO authenticated
USING (is_admin());

CREATE POLICY "Admins can update all orders"
ON orders FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete all orders"
ON orders FOR DELETE
TO authenticated
USING (is_admin());

-- Allow anyone to insert orders (for customer order forms)
CREATE POLICY "Anyone can insert orders"
ON orders FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- ============================================
-- 4. SET UP PROFILES TABLE POLICIES
-- ============================================

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can read profiles" ON profiles;

CREATE POLICY "Users can read profiles"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR is_admin());

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ============================================
-- 5. CREATE PROFILES FOR ALL EXISTING USERS
-- ============================================

-- This creates profiles for all existing users
-- They will NOT be admins by default
INSERT INTO profiles (id, email, admin, full_name)
SELECT 
  u.id,
  u.email,
  false, -- Default to non-admin
  COALESCE(u.raw_user_meta_data->>'full_name', u.email)
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM profiles p WHERE p.id = u.id
);

-- ============================================
-- 6. MAKE admin@admin.com AN ADMIN
-- ============================================

-- Insert or update profile for admin@admin.com
INSERT INTO profiles (id, email, admin, full_name)
SELECT 
  id, 
  email, 
  true, -- Set as admin
  COALESCE(raw_user_meta_data->>'full_name', 'Admin User')
FROM auth.users 
WHERE email = 'admin@admin.com'
ON CONFLICT (id) 
DO UPDATE SET 
  admin = true,
  updated_at = NOW();

-- ============================================
-- 7. GRANT PERMISSIONS
-- ============================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT INSERT ON orders TO authenticated, anon;
GRANT SELECT, UPDATE ON profiles TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, anon;

-- ============================================
-- 8. VERIFICATION
-- ============================================

-- Check if admin@admin.com is set as admin
SELECT 
  '✅ VERIFICATION RESULTS' as status,
  email,
  admin,
  full_name,
  created_at
FROM profiles
WHERE email = 'admin@admin.com';

-- List all admin users
SELECT 
  '📋 ALL ADMIN USERS' as info,
  email,
  admin,
  full_name
FROM profiles
WHERE admin = true
ORDER BY created_at DESC;

-- Check RLS policies on orders
SELECT 
  '🔒 ORDERS TABLE POLICIES' as info,
  policyname,
  cmd as operation
FROM pg_policies 
WHERE tablename = 'orders'
ORDER BY policyname;

-- Test if function exists
SELECT 
  '🔍 ADMIN CHECK FUNCTION' as info,
  proname as function_name,
  pronargs as num_args
FROM pg_proc 
WHERE proname = 'is_admin';

-- ============================================
-- 9. TEST QUERIES
-- ============================================

-- Test order count (should work for admin@admin.com when logged in)
SELECT 
  '📊 ORDERS COUNT' as info,
  COUNT(*) as total_orders
FROM orders;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
DECLARE
  admin_count INTEGER;
  admin_email_exists BOOLEAN;
BEGIN
  -- Check if admin@admin.com is set as admin
  SELECT EXISTS(
    SELECT 1 FROM profiles 
    WHERE email = 'admin@admin.com' AND admin = true
  ) INTO admin_email_exists;
  
  -- Count total admins
  SELECT COUNT(*) INTO admin_count 
  FROM profiles 
  WHERE admin = true;
  
  RAISE NOTICE '';
  RAISE NOTICE '================================';
  RAISE NOTICE '✅ SETUP COMPLETE FOR admin@admin.com';
  RAISE NOTICE '================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Results:';
  RAISE NOTICE '  • Profiles table: Created';
  RAISE NOTICE '  • is_admin() function: Created';
  RAISE NOTICE '  • RLS Policies: Configured';
  RAISE NOTICE '  • admin@admin.com status: %', 
    CASE WHEN admin_email_exists THEN 'ADMIN ✅' ELSE 'NOT FOUND ❌' END;
  RAISE NOTICE '  • Total admin users: %', admin_count;
  RAISE NOTICE '';
  
  IF admin_email_exists THEN
    RAISE NOTICE '🎉 admin@admin.com is now an admin!';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '  1. Login with admin@admin.com';
    RAISE NOTICE '  2. Navigate to Orders page';
    RAISE NOTICE '  3. You should see all orders';
  ELSE
    RAISE NOTICE '⚠️  admin@admin.com user not found in auth.users';
    RAISE NOTICE '';
    RAISE NOTICE 'Please create the user first:';
    RAISE NOTICE '  1. Go to Authentication → Users in Supabase';
    RAISE NOTICE '  2. Create user: admin@admin.com';
    RAISE NOTICE '  3. Run this script again';
  END IF;
  
  RAISE NOTICE '================================';
  RAISE NOTICE '';
END $$;

-- ============================================
-- TROUBLESHOOTING QUERIES
-- ============================================

-- If admin@admin.com can't see orders after login, run these:

-- Check if user exists in auth.users
SELECT 
  '👤 USER CHECK' as info,
  id,
  email,
  created_at,
  email_confirmed_at
FROM auth.users
WHERE email = 'admin@admin.com';

-- Check profile
SELECT 
  '📝 PROFILE CHECK' as info,
  id,
  email,
  admin,
  full_name,
  created_at
FROM profiles
WHERE email = 'admin@admin.com';

-- If no results above, the user doesn't exist yet
-- Create user in Supabase Dashboard → Authentication → Users
-- Then run this script again

-- ============================================
-- MANUAL FIX (if needed)
-- ============================================

-- If admin@admin.com exists but isn't admin, force set:
-- UPDATE profiles SET admin = true WHERE email = 'admin@admin.com';

-- If profile doesn't exist but user does, create it:
-- INSERT INTO profiles (id, email, admin, full_name)
-- SELECT id, email, true, 'Admin User'
-- FROM auth.users WHERE email = 'admin@admin.com'
-- ON CONFLICT (id) DO UPDATE SET admin = true;
