# 🔥 Firebase Setup - Step by Step (Super Easy!)

## ⏱️ Time: 10 minutes
## 📱 All you need: Google account

---

## PART 1: Create Firebase Project

### Step 1: Go to Firebase Console
1. Open this link in your browser: https://console.firebase.google.com
2. You should see a screen with a button **"Create a project"** or **"Add project"**
3. Click it

### Step 2: Name Your Project
1. Type: `job-tracker`
2. Click **Continue**

### Step 3: Google Analytics (Skip It)
1. You'll see a question about "Enable Google Analytics"
2. **Toggle it OFF** (turn it off)
3. Click **Create project**
4. **WAIT** - it will take 30 seconds to create the project
5. When done, click **Continue**

---

## PART 2: Create Web App

### Step 4: Add a Web App
1. You should see some icons at the top (</>, iOS, Android)
2. Click the **Web icon** that looks like `</>`
3. App name: `job-tracker-web`
4. Check the box: **"Also set up Firebase Hosting for this app"** (optional, but good)
5. Click **Register app**

### Step 5: Copy Your Firebase Config
**⚠️ IMPORTANT - COPY THESE VALUES**

You'll see a code block like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "job-tracker-abc.firebaseapp.com",
  projectId: "job-tracker-abc",
  storageBucket: "job-tracker-abc.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

**Copy all 6 values** and paste them somewhere safe (notepad, phone notes, etc):
- apiKey
- authDomain
- projectId
- storageBucket
- messagingSenderId
- appId

Click **Continue to console**

---

## PART 3: Enable Email/Password Login

### Step 6: Turn On Authentication
1. In the left sidebar, click **Authentication** (or "Build" → "Authentication")
2. You should see a big button that says **"Get started"** or **"Enable an authentication method"**
3. Click it

### Step 7: Enable Email/Password
1. Look for options like "Email/Password", "Google", "Facebook", etc.
2. Click on **Email/Password**
3. You'll see a toggle that says **Enable**
4. Click the toggle to turn it **ON** (blue)
5. Click **Save**

---

## PART 4: Create Firestore Database

### Step 8: Go to Firestore
1. In the left sidebar, look for **Firestore Database** (under "Build")
2. Click it
3. You should see a button: **"Create database"** or **"Start collection"**
4. Click **Create database**

### Step 9: Choose Settings
1. **Security rules**: Select **"Start in production mode"**
2. **Location**: Choose closest to you:
   - USA: `us-central1`
   - Europe: `europe-west1`
   - Asia: `asia-south1`
3. Click **Create**
4. **WAIT** - takes 30 seconds

---

## PART 5: Set Security Rules

### Step 10: Update Firestore Rules
1. In Firestore, click the **Rules** tab
2. Delete all the text and replace with the tightened rules from [`firestore.rules`](firestore.rules) in the repo root, or deploy them with `firebase deploy --only firestore:rules`.

These rules enforce:
- Only the authenticated user can read, update, or delete their own application and stage documents.
- Create rules also verify that the incoming document's `userId` matches the caller **and** that the parent application belongs to the same user. Status-history creates use `getAfter()` so the initial application + status write can succeed atomically.

3. Click **Publish**

---

## ✅ YOU'RE DONE WITH FIREBASE!

Now you have:
- ✅ Firebase project created
- ✅ Email/Password login enabled
- ✅ Firestore database ready
- ✅ Security rules set

---

## 📝 Next: Give Me Your Credentials

You now have 6 values. Reply with:

```
API Key: AIzaSyD...
Auth Domain: job-tracker-abc.firebaseapp.com
Project ID: job-tracker-abc
Storage Bucket: job-tracker-abc.appspot.com
Messaging Sender ID: 123456789
App ID: 1:123456789:web:abc123
```

Once you give me these, I will:
1. ✅ Create `.env.local` with these values
2. ✅ Test locally
3. ✅ Deploy to Vercel
4. ✅ Your app goes LIVE! 🚀

---

## 🆘 Stuck? Check These:

**Q: Can't find Firebase Console?**
A: Go to https://console.firebase.google.com and login with Google

**Q: Don't see the Web icon?**
A: Scroll down on the "Get started" page, it's usually at the bottom

**Q: Can't find Firestore?**
A: Look in left sidebar → "Build" section → "Firestore Database"

**Q: Don't see "Enable" toggle for Email/Password?**
A: Make sure you clicked on "Email/Password" (not "Email Link"), then look for the toggle switch

---

**Once you have your 6 credential values, message me and I'll do the rest!** ✨
