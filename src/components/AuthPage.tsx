'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [club, setClub] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: name, club } }
        })
        if (error) throw error
        setSuccess('Account aangemaakt! Check je email om te bevestigen.')
      }
    } catch (err: any) {
      setError(err.message || 'Er ging iets mis')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <svg viewBox="0 0 48 48" className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="24" cy="24" r="20" />
              <path d="M24 4 L28 16 L24 24 L16 18 Z" />
              <path d="M24 4 L20 16 L24 24 L32 18 Z" />
              <path d="M44 24 L32 18 L24 24 L28 36 Z" />
              <path d="M4 24 L16 18 L24 24 L20 36 Z" />
              <path d="M14 42 L20 36 L24 24 L16 18 Z" />
              <path d="M34 42 L28 36 L24 24 L32 18 Z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">Trainingsplanner</h1>
          <p className="text-gray-500 mt-2">Plan en beheer je voetbaltrainingen</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
          {/* Toggle */}
          <div className="flex mb-8 bg-gray-100 rounded-2xl p-1">
            <button
              onClick={() => { setIsLogin(true); setError(''); setSuccess('') }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-green-600 text-white shadow-md' : 'text-gray-500'}`}
            >Inloggen</button>
            <button
              onClick={() => { setIsLogin(false); setError(''); setSuccess('') }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-green-600 text-white shadow-md' : 'text-gray-500'}`}
            >Registreren</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Naam</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Jouw naam" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Club</label>
                  <input type="text" value={club} onChange={e => setClub(e.target.value)} placeholder="bijv. LSVV" />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@voorbeeld.nl" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Wachtwoord</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 tekens" required minLength={6} />
            </div>

            {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm">{error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-2xl text-sm">{success}</div>}

            <button type="submit" disabled={loading} className="btn btn-primary w-full text-base py-4 rounded-2xl">
              {loading ? 'Even wachten...' : isLogin ? 'Inloggen' : 'Account aanmaken'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-400 text-xs mt-6">Gratis te gebruiken • Geen creditcard vereist</p>
      </div>
    </div>
  )
}
