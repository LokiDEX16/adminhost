# 🎯 Setup Guide for admin@admin.com

## Quick Setup - 3 Steps

---

## Step 1: Ensure User Exists

### Option A: User Already Exists ✅
If you already have `admin@admin.com` user in Supabase, skip to Step 2.

### Option B: Create User First
1. Go to **Supabase Dashboard**
2. Navigate to **Authentication → Users**
3. Click **Add User**
4. Enter:
   - Email: `admin@admin.com`
   - Password: `YourSecurePassword123` (choose a strong password)
5. Click **Create User**

---

## Step 2: Run Setup Script

1. Go to **Supabase Dashboard → SQL Editor**
2. Click **New Query**
3. Open the file: `SETUP_FOR_ADMIN_USER.sql`
4. Copy the **entire content**
5. Paste into SQL Editor
6. Click **RUN** (or press Ctrl+Enter)

**That's it!** The script will:
- ✅ Create profiles table
- ✅ Set up admin check function
- ✅ Configure RLS policies on orders
- ✅ Make admin@admin.com an admin
- ✅ Show verification results

---

## Step 3: Verify & Login

### Verify Setup:
The script will show you:
```
✅ SETUP COMPLETE FOR admin@admin.com
  • admin@admin.com status: ADMIN ✅
  • Total admin users: 1
```

### Login & Test:
1. Go to your admin dashboard: `http://localhost:3000`
2. Login with:
   - Email: `admin@admin.com`
   - Password: (the one you set)
3. Navigate to **Orders** page
4. You should see all orders! 🎉

---

## 🔍 Verification Queries

Run these in Supabase SQL Editor to check status:

### Check if admin@admin.com is admin:
```sql
SELECT email, admin, full_name 
FROM profiles 
WHERE email = 'admin@admin.com';
```
Should show: `admin = true`

### Test admin function:
```sql
-- Login as admin@admin.com first, then run:
SELECT is_admin() as am_i_admin;
```
Should return: `true`

### Test orders access:
```sql
-- While logged in as admin@admin.com:
SELECT COUNT(*) FROM orders;
```
Should show order count (not an error)

---

## 🆘 Troubleshooting

### Problem: "User not found" after running script

**Cause:** admin@admin.com doesn't exist in auth.users

**Solution:**
1. Go to **Authentication → Users** in Supabase
2. Create the user: `admin@admin.com`
3. Run the setup script again

---

### Problem: Can't see orders after login

**Check 1: Is admin@admin.com actually admin?**
```sql
SELECT email, admin FROM profiles WHERE email = 'admin@admin.com';
```

If `admin = false` or no row found:
```sql
-- Force set as admin
UPDATE profiles SET admin = true WHERE email = 'admin@admin.com';

-- Or create profile if missing
INSERT INTO profiles (id, email, admin)
SELECT id, email, true FROM auth.users WHERE email = 'admin@admin.com'
ON CONFLICT (id) DO UPDATE SET admin = true;
```

**Check 2: Are you logged in?**
- Log out from admin dashboard
- Log back in with admin@admin.com
- Check Orders page again

**Check 3: Clear browser cache**
- Press Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Or clear cache in browser settings

---

### Problem: Script runs but shows "admin@admin.com: NOT FOUND ❌"

**Solution:**
The user doesn't exist. Create it first:

1. **Supabase Dashboard → Authentication → Users → Add User**
2. Email: `admin@admin.com`
3. Password: Choose a secure password
4. **Run the setup script again**

---

## 📊 What This Does

### Database Structure:
```
auth.users (Supabase)
    ↓
    admin@admin.com (user account)
    ↓
profiles table
    ↓
    admin@admin.com → admin = true ✅
    ↓
Can access orders ✅
```

### Other Users:
```
auth.users
    ↓
    other@user.com
    ↓
profiles table
    ↓
    other@user.com → admin = false ❌
    ↓
Cannot access orders ❌
```

---

## 🎯 Final Checklist

After running the script:

- [ ] User `admin@admin.com` exists in Authentication
- [ ] Script ran without errors
- [ ] Verification shows "ADMIN ✅"
- [ ] Can login with admin@admin.com
- [ ] Orders page displays orders
- [ ] No console errors (press F12)

---

## 🔐 Security Notes

- Only `admin@admin.com` can access orders
- Other users cannot see orders (even if authenticated)
- Customers can still place orders (insert allowed)
- Admin status is checked on every request
- Secure and follows RLS best practices

---

## 📋 Quick Commands

```sql
-- Check admin status
SELECT email, admin FROM profiles WHERE email = 'admin@admin.com';

-- Make admin (if needed)
UPDATE profiles SET admin = true WHERE email = 'admin@admin.com';

-- Test orders access
SELECT COUNT(*) FROM orders;

-- List all admins
SELECT email, admin FROM profiles WHERE admin = true;
```

---

## ✅ Success!

If you can:
1. ✅ Login with admin@admin.com
2. ✅ Navigate to Orders page
3. ✅ See orders in the table
4. ✅ Update order status

**Everything is working perfectly! 🎉**

---

## 📁 Related Files

- **SETUP_FOR_ADMIN_USER.sql** - The setup script (run this)
- **ADMIN_COMPLETE_SUMMARY.md** - General admin setup info
- **ADMIN_ACCESS_GUIDE.md** - Detailed troubleshooting

---

**Just run `SETUP_FOR_ADMIN_USER.sql` in Supabase SQL Editor and you're done! 🚀**
