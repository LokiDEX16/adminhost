-- ============================================
-- QUICK SETUP: Make Your User Admin
-- ============================================
-- Run this entire script in Supabase SQL Editor
-- This will set up everything in one go

-- ============================================
-- 1. CREATE PROFILES TABLE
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
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
DROP POLICY IF EXISTS "Admins can delete all orders" ON orders;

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
-- 4. CREATE PROFILE FOR ALL EXISTING USERS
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
-- 5. MAKE YOUR USER ADMIN
-- ============================================

-- METHOD 1: If you know your email, replace 'YOUR_EMAIL_HERE'
UPDATE profiles 
SET admin = true, updated_at = NOW()
WHERE email = 'YOUR_EMAIL_HERE';

-- If the above doesn't work (profile doesn't exist), use this:
INSERT INTO profiles (id, email, admin)
SELECT id, email, true
FROM auth.users
WHERE email = 'YOUR_EMAIL_HERE'
ON CONFLICT (id) DO UPDATE SET admin = true, updated_at = NOW();

-- ============================================
-- METHOD 2: If you're currently logged in
-- ============================================

-- Uncomment and run these lines if you're logged in right now:
-- INSERT INTO profiles (id, email, admin)
-- SELECT 
--   auth.uid(),
--   (SELECT email FROM auth.users WHERE id = auth.uid()),
--   true
-- ON CONFLICT (id) 
-- DO UPDATE SET admin = true, updated_at = NOW();

-- ============================================
-- 6. GRANT PERMISSIONS
-- ============================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT INSERT ON orders TO authenticated, anon;
GRANT SELECT, UPDATE ON profiles TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, anon;

-- ============================================
-- 7. CREATE PROFILE POLICIES (so users can see their own profile)
-- ============================================

CREATE POLICY IF NOT EXISTS "Users can read own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR is_admin());

CREATE POLICY IF NOT EXISTS "Admins can read all profiles"
ON profiles FOR SELECT
TO authenticated
USING (is_admin());

CREATE POLICY IF NOT EXISTS "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ============================================
-- 8. VERIFICATION
-- ============================================

-- Check profiles table
SELECT 'Profiles table:' as info;
SELECT id, email, admin, created_at FROM profiles ORDER BY created_at DESC;

-- Check which user is admin
SELECT 'Admin users:' as info;
SELECT email, admin, full_name FROM profiles WHERE admin = true;

-- Check RLS policies
SELECT 'Orders policies:' as info;
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'orders';

-- ============================================
-- 9. TEST QUERY (IMPORTANT!)
-- ============================================

-- Try to fetch orders - this should work if you're admin
SELECT 'Test orders fetch:' as info;
SELECT COUNT(*) as order_count FROM orders;

-- Check if you're admin
SELECT 'Am I admin?' as info, is_admin() as result;

-- ============================================
-- TROUBLESHOOTING
-- ============================================

-- If you still can't see orders, run these:

-- Check if you're logged in
SELECT 'My user ID:' as info, auth.uid() as user_id;

-- Check your profile
SELECT 'My profile:' as info;
SELECT * FROM profiles WHERE id = auth.uid();

-- If no profile exists or admin is false, force set yourself as admin:
-- Replace 'YOUR_EMAIL_HERE' with your actual email
UPDATE profiles SET admin = true WHERE email = 'YOUR_EMAIL_HERE';

-- Or if you know your UUID:
-- UPDATE profiles SET admin = true WHERE id = 'your-uuid-here';

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
DECLARE
  admin_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO admin_count FROM profiles WHERE admin = true;
  
  RAISE NOTICE '================================';
  RAISE NOTICE 'SETUP COMPLETE!';
  RAISE NOTICE '================================';
  RAISE NOTICE 'Profiles table: Created ✓';
  RAISE NOTICE 'RLS Policies: Configured ✓';
  RAISE NOTICE 'Admin check function: Created ✓';
  RAISE NOTICE 'Admin users: %', admin_count;
  RAISE NOTICE '';
  RAISE NOTICE 'IMPORTANT: Make sure to replace YOUR_EMAIL_HERE';
  RAISE NOTICE 'with your actual email in section 5 above!';
  RAISE NOTICE '================================';
END $$;
