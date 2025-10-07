# 🔥 FIRESTORE RULES SETUP - STEP BY STEP

## ⚠️ YOUR ERROR:
```
Error Updating Role
There was a problem setting your role. This is likely due to Firestore security rules.
```

## 🎯 THE FIX (Takes 2 Minutes)

### **Step 1: Open Firebase Console**
Click this link: https://console.firebase.google.com/project/glyde-platform/firestore/rules

Or manually:
1. Go to https://console.firebase.google.com/
2. Click on **glyde-platform** project
3. In the left sidebar, click **Firestore Database**
4. Click the **Rules** tab at the top

---

### **Step 2: Copy the Rules**

Open the `firestore.rules` file in this project and copy **EVERYTHING**:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can read/write their own document
    match /users/{userId} {
      // Allow users to read and update their own document
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Allow all authenticated users to read any user (for listing)
      allow read: if request.auth != null;
    }

    // All other collections - allow any authenticated user to read/write
    match /{collection}/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

### **Step 3: Paste & Publish**

1. **Delete** everything in the Firebase Console rules editor
2. **Paste** the rules you just copied
3. Click the **Publish** button (top right)
4. Confirm by clicking **Publish** again

---

### **Step 4: Test It**

1. Go back to your app (http://localhost:5173)
2. **Refresh the page** (F5)
3. Try selecting a role again
4. ✅ It should work now!

---

## 🎉 What This Does

These rules allow:
- ✅ Authenticated users to read/write their own user document
- ✅ Authenticated users to read other users (for listing drivers, clients, etc.)
- ✅ Authenticated users to access all other collections (shipments, vehicles, routes, etc.)
- ❌ Unauthenticated users are blocked from everything

---

## 🐛 Still Getting Errors?

### Check if Rules are Published:
1. Go to Firebase Console → Firestore → Rules
2. Look for a green checkmark next to "Published"
3. Check the "Last published" timestamp - should be recent

### Clear Browser Cache:
1. Press **F12** to open DevTools
2. Go to **Application** tab
3. Click **Clear storage** → **Clear site data**
4. **Refresh** the page

### Check Console Logs:
1. Press **F12** → **Console** tab
2. Look for any red error messages
3. If you see "permission-denied", rules aren't published yet

---

## 📞 Current Rules Status

Before applying these rules, your Firestore probably has **default rules** that block all writes:

```javascript
// ❌ DEFAULT RULES (blocking everything)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;  // Everything blocked!
    }
  }
}
```

After applying, you'll have **proper rules** that allow authenticated access! ✅

---

## 🚀 Ready to Go!

Once you publish the rules, you'll be able to:
- ✅ Select your role (Individual, Business, Partner, or Driver)
- ✅ Choose your subscription plan
- ✅ Access your dashboard
- ✅ Create shipments, manage drivers, track vehicles, etc.

**The rules MUST be published in Firebase Console for the app to work!**
