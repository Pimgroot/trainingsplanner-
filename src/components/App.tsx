'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { DEFAULT_EXERCISES } from '@/lib/defaultExercises'
import type { User } from '@supabase/supabase-js'
import type { Exercise, Training, SeasonBlock } from '@/lib/types'
import PlannerTab from './tabs/PlannerTab'
import DatabaseTab from './tabs/DatabaseTab'
import FieldTab from './tabs/FieldTab'
import SeasonTab from './tabs/SeasonTab'
import ExportTab from './tabs/ExportTab'

const TABS = [
  { id: 'planner', icon: '📋', label: 'Planner' },
  { id: 'database', icon: '📚', label: 'Oefeningen' },
  { id: 'field', icon: '⚽', label: 'Veld' },
  { id: 'season', icon: '📅', label: 'Seizoen' },
  { id: 'export', icon: '📤', label: 'Delen' },
]

export default function App({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState('planner')
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [trainings, setTrainings] = useState<Training[]>([])
  const [seasonBlocks, setSeasonBlocks] = useState<SeasonBlock[]>([])
  const [loading, setLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)

  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Trainer'

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const { data: exData } = await supabase.from('exercises').select('*').eq('user_id', user.id).order('cat')
      if (!exData || exData.length === 0) {
        const defaults = DEFAULT_EXERCISES.map(ex => ({ ...ex, user_id: user.id, is_default: true }))
        const { data: seeded } = await supabase.from('exercises').insert(defaults).select()
        setExercises(seeded || [])
      } else {
        setExercises(exData)
      }
      const { data: trData } = await supabase.from('trainings').select('*').eq('user_id', user.id).order('datum', { ascending: false })
      setTrainings(trData || [])
      const { data: sbData } = await supabase.from('season_blocks').select('*').eq('user_id', user.id).order('start_week')
      setSeasonBlocks(sbData || [])
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => { loadData() }, [loadData])

  const handleLogout = async () => { await supabase.auth.signOut() }

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-bounce">⚽</div>
        <div className="text-gray-400 font-medium">Trainingen laden...</div>
      </div>
    </div>
  )

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          <div className="text-green-600 text-2xl">⚽</div>
          <div>
            <h1 className="text-lg font-extrabold text-gray-900">Trainingsplanner</h1>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-all">
            <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 w-48 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <div className="font-bold text-sm text-gray-900">{displayName}</div>
                <div className="text-xs text-gray-400 truncate">{user.email}</div>
              </div>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-all">
                Uitloggen
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Tabs */}
      <nav className="bg-white border-b border-gray-200 overflow-x-auto">
        <div className="flex">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setMenuOpen(false) }}
              className={`flex-1 min-w-0 py-3 px-2 flex flex-col items-center gap-0.5 text-xs font-semibold transition-all relative
                ${activeTab === tab.id ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <span className="text-lg">{tab.icon}</span>
              {tab.label}
              {activeTab === tab.id && <span className="absolute bottom-0 left-[15%] right-[15%] h-[3px] bg-green-600 rounded-t-full" />}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto" onClick={() => setMenuOpen(false)}>
        {activeTab === 'planner' && <PlannerTab exercises={exercises} trainings={trainings} setTrainings={setTrainings} userId={user.id} />}
        {activeTab === 'database' && <DatabaseTab exercises={exercises} setExercises={setExercises} userId={user.id} />}
        {activeTab === 'field' && <FieldTab exercises={exercises} />}
        {activeTab === 'season' && <SeasonTab trainings={trainings} seasonBlocks={seasonBlocks} setSeasonBlocks={setSeasonBlocks} userId={user.id} />}
        {activeTab === 'export' && <ExportTab exercises={exercises} trainings={trainings} seasonBlocks={seasonBlocks} setExercises={setExercises} setTrainings={setTrainings} setSeasonBlocks={setSeasonBlocks} userId={user.id} />}
      </main>
    </div>
  )
}
