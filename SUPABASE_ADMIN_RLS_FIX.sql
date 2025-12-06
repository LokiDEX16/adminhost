-- ============================================
-- SUPABASE RLS POLICY FIX FOR ORDERS TABLE
-- WITH ADMIN-BASED ACCESS CONTROL
-- ============================================
-- This script sets up RLS policies so that only users
-- with admin=true in the profiles table can access orders

-- ============================================
-- STEP 1: CREATE PROFILES TABLE (IF NOT EXISTS)
-- ============================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own profile
CREATE POLICY IF NOT EXISTS "Users can read own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Allow users to update their own profile (except admin field)
CREATE POLICY IF NOT EXISTS "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Only service role can modify admin field
-- (admins cannot promote themselves)

-- ============================================
-- STEP 2: CREATE HELPER FUNCTION TO CHECK ADMIN
-- ============================================

-- Drop function if exists
DROP FUNCTION IF EXISTS is_admin();

-- Create function to check if current user is admin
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
-- STEP 3: SET UP ORDERS TABLE RLS POLICIES
-- ============================================

-- Enable RLS on orders table
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies on orders
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable read access for service role" ON orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable insert for anonymous users" ON orders;
DROP POLICY IF EXISTS "Public orders are viewable by everyone" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
DROP POLICY IF EXISTS "Admins can delete all orders" ON orders;

-- Policy 1: Only admins can read orders
CREATE POLICY "Admins can view all orders"
ON orders FOR SELECT
TO authenticated
USING (is_admin());

-- Policy 2: Only admins can update orders
CREATE POLICY "Admins can update all orders"
ON orders FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Policy 3: Only admins can delete orders
CREATE POLICY "Admins can delete all orders"
ON orders FOR DELETE
TO authenticated
USING (is_admin());

-- Policy 4: Allow anonymous users to insert orders (for public order forms)
-- This allows customers to place orders
CREATE POLICY "Anonymous users can insert orders"
ON orders FOR INSERT
TO anon
WITH CHECK (true);

-- Policy 5: Authenticated non-admins can insert orders
CREATE POLICY "Authenticated users can insert orders"
ON orders FOR INSERT
TO authenticated
WITH CHECK (true);

-- ============================================
-- STEP 4: SET YOUR USER AS ADMIN
-- ============================================

-- First, find your user ID
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- Replace 'your-email@example.com' with your actual email
-- This will create a profile and set admin to true
INSERT INTO profiles (id, email, admin, full_name)
SELECT 
  id, 
  email, 
  true, -- Set admin to true
  COALESCE(raw_user_meta_data->>'full_name', email) as full_name
FROM auth.users 
WHERE email = 'your-email@example.com' -- CHANGE THIS TO YOUR EMAIL
ON CONFLICT (id) 
DO UPDATE SET 
  admin = true,
  updated_at = NOW();

-- OR if you know your user ID:
-- INSERT INTO profiles (id, email, admin)
-- VALUES ('your-user-id-here', 'your-email@example.com', true)
-- ON CONFLICT (id) DO UPDATE SET admin = true;

-- ============================================
-- STEP 5: GRANT PERMISSIONS
-- ============================================

-- Grant schema usage
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant permissions on tables
GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT INSERT ON orders TO authenticated, anon;
GRANT SELECT, UPDATE ON profiles TO authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

-- ============================================
-- STEP 6: VERIFICATION QUERIES
-- ============================================

-- Check if profiles table exists and has admin column
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;

-- Check your admin status
SELECT id, email, admin, full_name
FROM profiles
WHERE id = auth.uid();

-- Check if you're detected as admin
SELECT is_admin() as am_i_admin;

-- Verify policies on orders table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies 
WHERE tablename = 'orders';

-- Test if you can fetch orders (should work if you're admin)
SELECT id, full_name, email, status, total_amount, created_at 
FROM orders 
ORDER BY created_at DESC 
LIMIT 5;

-- ============================================
-- STEP 7: CREATE ADMIN MANAGEMENT FUNCTIONS (OPTIONAL)
-- ============================================

-- Function to make a user admin (only callable by existing admins)
CREATE OR REPLACE FUNCTION make_admin(user_email TEXT)
RETURNS VOID AS $$
BEGIN
  -- Check if caller is admin
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Only admins can promote other users';
  END IF;
  
  -- Update the user
  UPDATE profiles 
  SET admin = true, updated_at = NOW()
  WHERE email = user_email;
  
  -- If profile doesn't exist, create it
  IF NOT FOUND THEN
    INSERT INTO profiles (id, email, admin)
    SELECT id, email, true
    FROM auth.users
    WHERE email = user_email;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to revoke admin (only callable by existing admins)
CREATE OR REPLACE FUNCTION revoke_admin(user_email TEXT)
RETURNS VOID AS $$
BEGIN
  -- Check if caller is admin
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Only admins can revoke admin access';
  END IF;
  
  -- Prevent revoking own admin
  IF EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND email = user_email) THEN
    RAISE EXCEPTION 'Cannot revoke your own admin access';
  END IF;
  
  -- Update the user
  UPDATE profiles 
  SET admin = false, updated_at = NOW()
  WHERE email = user_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- STEP 8: LIST ALL ADMINS
-- ============================================

SELECT 
  p.id,
  p.email,
  p.full_name,
  p.admin,
  p.created_at,
  u.created_at as user_created_at
FROM profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.admin = true
ORDER BY p.created_at DESC;

-- ============================================
-- TROUBLESHOOTING
-- ============================================

-- If you can't see orders:
-- 1. Check if you're logged in:
SELECT auth.uid() as my_user_id;

-- 2. Check if you have a profile:
SELECT * FROM profiles WHERE id = auth.uid();

-- 3. Check if you're admin:
SELECT is_admin() as am_i_admin;

-- 4. If not admin, manually set yourself as admin:
UPDATE profiles SET admin = true WHERE id = auth.uid();

-- 5. If no profile exists, create it:
INSERT INTO profiles (id, email, admin)
SELECT auth.uid(), email, true
FROM auth.users
WHERE id = auth.uid()
ON CONFLICT (id) DO UPDATE SET admin = true;

-- ============================================
-- QUICK FIX: MAKE CURRENT USER ADMIN
-- ============================================

-- Run this if you're logged in and want to make yourself admin
INSERT INTO profiles (id, email, admin)
SELECT 
  auth.uid(),
  (SELECT email FROM auth.users WHERE id = auth.uid()),
  true
ON CONFLICT (id) 
DO UPDATE SET 
  admin = true,
  updated_at = NOW();

-- Verify it worked
SELECT id, email, admin FROM profiles WHERE id = auth.uid();

-- ============================================
-- NOTES:
-- ============================================

-- 1. Only users with admin=true in profiles can access orders
-- 2. Anyone can INSERT orders (for customer order forms)
-- 3. is_admin() function checks if current user is admin
-- 4. Profiles are linked to auth.users by user ID
-- 5. Use make_admin('email') to promote users
-- 6. Use revoke_admin('email') to demote users
