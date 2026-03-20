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
          email,
          password,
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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-lsvv rounded-full flex items-center justify-center text-4xl mx-auto mb-4">⚽</div>
          <h1 className="text-2xl font-bold text-lsvv-dark">LSVV Trainingsplanner</h1>
          <p className="text-gray-500 text-sm mt-1">Plan je trainingen, volg het seizoen</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => { setIsLogin(true); setError(''); setSuccess('') }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${isLogin ? 'bg-lsvv text-white shadow' : 'text-gray-500'}`}
            >Inloggen</button>
            <button
              onClick={() => { setIsLogin(false); setError(''); setSuccess('') }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${!isLogin ? 'bg-lsvv text-white shadow' : 'text-gray-500'}`}
            >Registreren</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Naam</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Jouw naam" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Club</label>
                  <input type="text" value={club} onChange={e => setClub(e.target.value)} placeholder="bijv. LSVV" />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@voorbeeld.nl" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Wachtwoord</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 tekens" required minLength={6} />
            </div>

            {error && <div className="bg-red-50 text-red-700 p-3 rounded-xl text-sm">{error}</div>}
            {success && <div className="bg-green-50 text-green-700 p-3 rounded-xl text-sm">{success}</div>}

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base rounded-xl">
              {loading ? '⏳ Even wachten...' : isLogin ? '🔑 Inloggen' : '✅ Account aanmaken'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
