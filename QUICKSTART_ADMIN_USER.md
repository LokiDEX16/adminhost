# ⚡ ULTRA-QUICK: Setup for admin@admin.com

## 🎯 The Task:
Make ONLY `admin@admin.com` able to see orders.

---

## ⚡ 3-Step Setup:

### 1️⃣ Create User (if not exists)
**Supabase Dashboard → Authentication → Users → Add User**
- Email: `admin@admin.com`
- Password: (your choice)

### 2️⃣ Run Script
**Supabase Dashboard → SQL Editor → New Query**
- Open file: `SETUP_FOR_ADMIN_USER.sql`
- Copy entire content
- Paste and click **RUN**

### 3️⃣ Login
- Go to `http://localhost:3000`
- Login: `admin@admin.com`
- Check Orders page → Should work ✅

---

## ✅ Verify It Worked

In Supabase SQL Editor:
```sql
SELECT email, admin FROM profiles WHERE email = 'admin@admin.com';
-- Should show: admin = true
```

---

## 🆘 Quick Fixes

### Can't see orders?
```sql
-- Run this:
UPDATE profiles SET admin = true WHERE email = 'admin@admin.com';
-- Then logout/login
```

### User doesn't exist?
```sql
-- Check:
SELECT email FROM auth.users WHERE email = 'admin@admin.com';
-- If empty, create user in Supabase Dashboard first
```

---

## 🎉 Done!

**Result:**
- ✅ `admin@admin.com` → Can see orders
- ❌ All other users → Cannot see orders
- ✅ Anyone → Can place orders (customers)

---

**File to run:** `SETUP_FOR_ADMIN_USER.sql`
**Guide to read:** `ADMIN_USER_GUIDE.md`
