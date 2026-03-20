'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { DEFAULT_EXERCISES } from '@/lib/defaultExercises'
import type { User } from '@supabase/supabase-js'
import type { Exercise, Training, TrainingExercise, SeasonBlock } from '@/lib/types'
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

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      // Load exercises
      const { data: exData } = await supabase
        .from('exercises')
        .select('*')
        .eq('user_id', user.id)
        .order('cat', { ascending: true })

      // If no exercises, seed defaults
      if (!exData || exData.length === 0) {
        const defaults = DEFAULT_EXERCISES.map(ex => ({ ...ex, user_id: user.id, is_default: true }))
        const { data: seeded } = await supabase.from('exercises').insert(defaults).select()
        setExercises(seeded || [])
      } else {
        setExercises(exData)
      }

      // Load trainings
      const { data: trData } = await supabase
        .from('trainings')
        .select('*')
        .eq('user_id', user.id)
        .order('datum', { ascending: false })
      setTrainings(trData || [])

      // Load season blocks
      const { data: sbData } = await supabase
        .from('season_blocks')
        .select('*')
        .eq('user_id', user.id)
        .order('start_week', { ascending: true })
      setSeasonBlocks(sbData || [])
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => { loadData() }, [loadData])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4 animate-bounce">⚽</div>
        <div className="text-gray-500">Trainingen laden...</div>
      </div>
    </div>
  )

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-lsvv to-lsvv-dark text-white px-4 py-3 flex items-center gap-3 z-50">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">⚽</div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold tracking-wide">LSVV Trainingsplanner</h1>
          <div className="text-xs opacity-80 truncate">{user.email}</div>
        </div>
        <button onClick={handleLogout} className="text-xs bg-white/20 px-3 py-1.5 rounded-lg hover:bg-white/30 transition-all">
          Uitloggen
        </button>
      </header>

      {/* Tabs */}
      <nav className="flex bg-white border-b-2 border-gray-200 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-0 py-2.5 px-1 flex flex-col items-center gap-0.5 text-[0.65rem] font-semibold transition-all relative
              ${activeTab === tab.id ? 'text-lsvv' : 'text-gray-400'}`}
          >
            <span className="text-xl">{tab.icon}</span>
            {tab.label}
            {activeTab === tab.id && <span className="absolute bottom-[-2px] left-[10%] right-[10%] h-[3px] bg-lsvv rounded-t" />}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-4">
        {activeTab === 'planner' && (
          <PlannerTab
            exercises={exercises}
            trainings={trainings}
            setTrainings={setTrainings}
            userId={user.id}
          />
        )}
        {activeTab === 'database' && (
          <DatabaseTab
            exercises={exercises}
            setExercises={setExercises}
            userId={user.id}
          />
        )}
        {activeTab === 'field' && <FieldTab exercises={exercises} />}
        {activeTab === 'season' && (
          <SeasonTab
            trainings={trainings}
            seasonBlocks={seasonBlocks}
            setSeasonBlocks={setSeasonBlocks}
            userId={user.id}
          />
        )}
        {activeTab === 'export' && (
          <ExportTab
            exercises={exercises}
            trainings={trainings}
            seasonBlocks={seasonBlocks}
            setExercises={setExercises}
            setTrainings={setTrainings}
            setSeasonBlocks={setSeasonBlocks}
            userId={user.id}
          />
        )}
      </main>
    </div>
  )
}
