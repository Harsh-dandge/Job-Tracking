# 🚀 Live Deployment Guide - Firebase + Vercel

## Phase 1: Firebase Setup (5 minutes)

### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **+ Add Project**
3. Project name: `job-tracker` (or your choice)
4. Enable Google Analytics: **No** (keep simple)
5. Click **Create Project**

### Step 2: Get Firebase Credentials
1. Click the **Web icon** (</>) to create a web app
2. App name: `job-tracker-web`
3. Copy the Firebase config (you'll need this)
4. In the left menu → **Authentication** → **Sign-in method**
5. Enable **Email/Password** provider
6. Go to **Firestore Database**
7. Click **Create Database**
8. Select **Start in production mode**
9. Region: Select closest to you (e.g., `us-central1`)
10. Click **Create**

### Step 3: Set Firestore Rules
In Firestore → **Rules** tab, replace with:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```
Click **Publish**.

---

## Phase 2: Code Changes (15 minutes)

### Step 4: Install Firebase Dependencies
```bash
npm install firebase
```

### Step 5: Create Firebase Config File
Create `src/lib/firebase.ts` with your credentials (see IMPLEMENTATION_STEPS.md)

### Step 6: Migrate Dexie → Firebase
Update `src/lib/useApplications.ts` to use Firebase instead of local storage

### Step 7: Add Authentication
Create login/signup flows

---

## Phase 3: Deployment (5 minutes)

### Step 8: Deploy to Vercel
1. Push code to GitHub
2. Go to [Vercel.com](https://vercel.com)
3. Click **Import Project**
4. Select your GitHub repo
5. Click **Deploy**
6. Set environment variables in Vercel dashboard
7. Your app is now LIVE! 🎉

---

## How It Works

```
Your Phone/Tablet/Desktop
         ↓
    Vercel (Live URL)
         ↓
    Firebase (Cloud Database)
         ↓
    Your Data (Always Available)
```

Once you log in, **your data syncs in real-time** across all devices.

---

## Next Steps

1. ✅ Complete Firebase setup above
2. ✅ Run `npm install firebase`
3. ✅ Apply code changes (see IMPLEMENTATION_STEPS.md)
4. ✅ Test locally: `npm run dev`
5. ✅ Push to GitHub
6. ✅ Deploy to Vercel

**Total time: ~30 minutes**
