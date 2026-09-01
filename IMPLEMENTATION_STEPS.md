# Implementation Steps - Code Changes

## Step 1: Install Firebase
```bash
npm install firebase
```

## Step 2: Create Firebase Config File

Create `src/lib/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

**Replace the values** from your Firebase Console → Project Settings

## Step 3: Create Authentication Service

Create `src/lib/authService.ts`:

```typescript
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth } from './firebase';

export const authService = {
  signup: (email: string, password: string) => 
    createUserWithEmailAndPassword(auth, email, password),
    
  login: (email: string, password: string) => 
    signInWithEmailAndPassword(auth, email, password),
    
  logout: () => signOut(auth),
  
  onAuthChange: (callback: (user: User | null) => void) => 
    onAuthStateChanged(auth, callback)
};
```

## Step 4: Update useApplications Hook

Update `src/lib/useApplications.ts` to use Firebase Firestore:

```typescript
import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { auth } from './firebase';
import type { Application, ApplicationStatus } from '../types';

export function useApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentUser = auth.currentUser;

  // Load applications from Firestore
  useEffect(() => {
    if (!currentUser) {
      setApplications([]);
      setLoading(false);
      return;
    }

    const loadApplications = async () => {
      try {
        const q = query(
          collection(db, 'applications'),
          where('userId', '==', currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const apps = querySnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })) as Application[];
        setApplications(apps);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading applications');
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [currentUser]);

  const addApplication = async (data: Omit<Application, 'id'>) => {
    if (!currentUser) throw new Error('User not authenticated');
    const docRef = await addDoc(collection(db, 'applications'), {
      ...data,
      userId: currentUser.uid
    });
    return docRef.id;
  };

  const updateApplication = async (id: string, updates: Partial<Application>) => {
    if (!currentUser) throw new Error('User not authenticated');
    await updateDoc(doc(db, 'applications', id), updates);
  };

  const deleteApplication = async (id: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    await deleteDoc(doc(db, 'applications', id));
  };

  return {
    applications,
    loading,
    error,
    addApplication,
    updateApplication,
    deleteApplication
  };
}
```

## Step 5: Create Login Component

Create `src/components/LoginForm.tsx`:

```typescript
import { useState } from 'react';
import { authService } from '../lib/authService';
import { toast } from 'sonner';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignup) {
        await authService.signup(email, password);
        toast.success('Account created! Welcome!');
      } else {
        await authService.login(email, password);
        toast.success('Logged in!');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Loading...' : isSignup ? 'Sign Up' : 'Log In'}
          </button>
        </form>
        
        <button
          onClick={() => setIsSignup(!isSignup)}
          className="w-full mt-4 text-blue-600 hover:text-blue-700 text-sm"
        >
          {isSignup ? 'Already have an account? Log in' : 'Need an account? Sign up'}
        </button>
      </div>
    </div>
  );
}
```

## Step 6: Update App.tsx

Wrap your app with auth check:

```typescript
import { useState, useEffect } from 'react';
import { auth } from './lib/firebase';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import type { User } from 'firebase/auth';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div>
      <Dashboard />
      <button
        onClick={() => auth.signOut()}
        className="absolute top-4 right-4 px-4 py-2 bg-red-600 text-white rounded"
      >
        Logout
      </button>
    </div>
  );
}

export default App;
```

## Step 7: Update Firestore Data Models

Update `src/types.ts` to include userId:

```typescript
export interface Application {
  id: string;
  userId: string; // NEW: For user separation
  company: string;
  position: string;
  // ... rest of fields
}
```

---

## Testing Locally

```bash
npm run dev
```

1. Create an account
2. Add an application
3. Refresh page - data persists!
4. Open in another tab - see real-time sync!

## Next: Deploy to Vercel

See DEPLOYMENT_GUIDE.md for cloud deployment steps.
