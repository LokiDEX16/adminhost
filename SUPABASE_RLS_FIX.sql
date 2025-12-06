-- ============================================
-- SUPABASE RLS POLICY FIX FOR ORDERS TABLE
-- ============================================
-- Run this in your Supabase SQL Editor
-- This will enable proper access to the orders table

-- First, check if RLS is enabled on orders table
-- If there are no rows returned, RLS policies might be blocking access

-- Step 1: Check current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'orders';

-- Step 2: Check existing policies
SELECT * FROM pg_policies WHERE tablename = 'orders';

-- ============================================
-- OPTION 1: Disable RLS (FOR DEVELOPMENT ONLY)
-- ============================================
-- WARNING: This allows anyone to read/write orders
-- Only use this for testing or if your app handles auth differently

-- Uncomment the line below to disable RLS (NOT RECOMMENDED FOR PRODUCTION)
-- ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- ============================================
-- OPTION 2: Enable RLS with Proper Policies (RECOMMENDED)
-- ============================================

-- Enable RLS on orders table
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON orders;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON orders;

-- Policy 1: Allow authenticated users to read all orders
CREATE POLICY "Enable read access for authenticated users" 
ON orders FOR SELECT 
TO authenticated
USING (true);

-- Policy 2: Allow service role to read all orders
CREATE POLICY "Enable read access for service role" 
ON orders FOR SELECT 
TO service_role
USING (true);

-- Policy 3: Allow authenticated users to insert orders
CREATE POLICY "Enable insert for authenticated users" 
ON orders FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Policy 4: Allow authenticated users to update orders
CREATE POLICY "Enable update for authenticated users" 
ON orders FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- Policy 5: Allow authenticated users to delete orders (optional)
CREATE POLICY "Enable delete for authenticated users" 
ON orders FOR DELETE 
TO authenticated
USING (true);

-- Policy 6: Allow anon users to insert orders (for public order forms)
CREATE POLICY "Enable insert for anonymous users" 
ON orders FOR INSERT 
TO anon
WITH CHECK (true);

-- ============================================
-- OPTION 3: Public Access (IF ORDERS SHOULD BE PUBLIC)
-- ============================================
-- Only use this if orders should be publicly readable

-- Uncomment the lines below for public read access
-- CREATE POLICY "Public orders are viewable by everyone"
-- ON orders FOR SELECT
-- TO public
-- USING (true);

-- ============================================
-- VERIFY POLICIES WERE CREATED
-- ============================================
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'orders';

-- ============================================
-- TEST QUERY
-- ============================================
-- Run this to test if you can now fetch orders
SELECT id, full_name, email, status, total_amount, created_at 
FROM orders 
ORDER BY created_at DESC 
LIMIT 5;

-- ============================================
-- GRANT PERMISSIONS (IF NEEDED)
-- ============================================
-- Grant usage on the schema
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant permissions on the orders table
GRANT ALL ON orders TO authenticated;
GRANT SELECT, INSERT ON orders TO anon;

-- Grant sequence permissions (for auto-incrementing IDs)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

-- ============================================
-- CHECK TABLE STRUCTURE
-- ============================================
-- Verify the orders table has all required columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'orders'
ORDER BY ordinal_position;
