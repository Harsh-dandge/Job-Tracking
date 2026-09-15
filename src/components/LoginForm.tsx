import { useState } from 'react'
import { authService } from '../lib/authService'
import { toast } from 'sonner'
import { Lock, Mail, Sparkles } from 'lucide-react'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter both email and password')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      if (isSignup) {
        const credential = await authService.signup(email.trim(), password)
        console.info('[Login] signed up:', credential.user.email)
        toast.success('Account created! Welcome!')
      } else {
        const credential = await authService.login(email.trim(), password)
        console.info('[Login] signed in:', credential.user.email)
        toast.success('Logged in successfully!')
      }
      // No need to clear input — the parent AppShell re-renders when
      // onAuthStateChanged fires, which will unmount this form.
    } catch (error: unknown) {
      console.error('[Login] error:', error)
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl shadow-lg">
            <Lock className="w-6 h-6 text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-center text-zinc-900 dark:text-zinc-100">
          Job Tracker
        </h2>
        <p className="text-center text-zinc-600 mb-6 dark:text-zinc-400">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2 dark:text-zinc-300">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 dark:text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full pl-10 pr-4 py-2.5 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:ring-blue-400"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2 dark:text-zinc-300">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 dark:text-zinc-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:ring-blue-400"
                required
                disabled={loading}
                minLength={6}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
          >
            {loading ? (
              'Please wait...'
            ) : isSignup ? (
              <>
                <Sparkles size={16} />
                Create Account
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setEmail('')
              setPassword('')
            }}
            className="w-full text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors dark:text-blue-400 dark:hover:text-blue-300"
          >
            {isSignup
              ? '✓ Already have an account? Sign in'
              : '✨ Need an account? Create one'}
          </button>
        </div>

        <p className="text-xs text-zinc-500 text-center mt-4 dark:text-zinc-400">
          Your data syncs across all your devices via Firebase
        </p>
      </div>
    </div>
  )
}
