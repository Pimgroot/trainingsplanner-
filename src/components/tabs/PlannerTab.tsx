'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Exercise, Training, TrainingExercise } from '@/lib/types'

interface Props {
  exercises: Exercise[]
  trainings: Training[]
  setTrainings: (t: Training[]) => void
  userId: string
}

export default function PlannerTab({ exercises, trainings, setTrainings, userId }: Props) {
  const [view, setView] = useState<'list' | 'edit' | 'view'>('list')
  const [current, setCurrent] = useState<Partial<Training>>({})
  const [editId, setEditId] = useState<string | null>(null)
  const [showPicker, setShowPicker] = useState(false)
  const [pickerFilter, setPickerFilter] = useState('Alle')
  const [pickerSearch, setPickerSearch] = useState('')
  const [viewTraining, setViewTraining] = useState<Training | null>(null)

  const cats = ['Alle', 'Warming-up', 'Techniek', 'Positiespel', 'Partijvorm', 'Afwerken', 'Cooling-down']
  const totalTime = (oef: TrainingExercise[]) => oef.reduce((s, o) => s + (o.tijd || 0), 0)

  const openNew = () => {
    setCurrent({ datum: new Date().toISOString().split('T')[0], team: 'MO13', thema: '', oefeningen: [] })
    setEditId(null); setView('edit')
  }
  const openEdit = (t: Training) => { setCurrent({ ...t }); setEditId(t.id); setView('edit') }
  const openView = (t: Training) => { setViewTraining(t); setView('view') }

  const addExercise = (ex: Exercise) => {
    setCurrent({ ...current, oefeningen: [...(current.oefeningen || []), { exId: ex.id, tijd: ex.duur, notities: '' }] })
    setShowPicker(false)
  }
  const removeExercise = (idx: number) => { const o = [...(current.oefeningen || [])]; o.splice(idx, 1); setCurrent({ ...current, oefeningen: o }) }
  const updateExTime = (idx: number, tijd: number) => { const o = [...(current.oefeningen || [])]; o[idx] = { ...o[idx], tijd }; setCurrent({ ...current, oefeningen: o }) }
  const updateExNotes = (idx: number, notities: string) => { const o = [...(current.oefeningen || [])]; o[idx] = { ...o[idx], notities }; setCurrent({ ...current, oefeningen: o }) }
  const moveExercise = (idx: number, dir: -1 | 1) => {
    const o = [...(current.oefeningen || [])]; const n = idx + dir
    if (n < 0 || n >= o.length) return;
    [o[idx], o[n]] = [o[n], o[idx]]; setCurrent({ ...current, oefeningen: o })
  }

  const save = async () => {
    const data = { user_id: userId, datum: current.datum || new Date().toISOString().split('T')[0], team: current.team || 'MO13', thema: current.thema || '', oefeningen: current.oefeningen || [] }
    if (editId) {
      const { data: updated } = await supabase.from('trainings').update(data).eq('id', editId).select().single()
      if (updated) setTrainings(trainings.map(t => t.id === editId ? updated : t))
    } else {
      const { data: created } = await supabase.from('trainings').insert(data).select().single()
      if (created) setTrainings([created, ...trainings])
    }
    setView('list')
  }

  const deleteTraining = async (id: string) => {
    if (!confirm('Training verwijderen?')) return
    await supabase.from('trainings').delete().eq('id', id)
    setTrainings(trainings.filter(t => t.id !== id))
  }

  const copyTraining = async (t: Training) => {
    const { data: created } = await supabase.from('trainings').insert({ user_id: userId, datum: t.datum, team: t.team, thema: (t.thema || '') + ' (kopie)', oefeningen: t.oefeningen }).select().single()
    if (created) setTrainings([created, ...trainings])
  }

  const filteredPicker = exercises.filter(e => {
    if (pickerFilter !== 'Alle' && e.cat !== pickerFilter) return false
    if (pickerSearch && !e.naam.toLowerCase().includes(pickerSearch.toLowerCase())) return false
    return true
  })

  // LIST VIEW
  if (view === 'list') return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-gray-900">Trainingen</h2>
        <p className="text-gray-400 text-sm mt-1">Beheer je trainingsplannen</p>
      </div>
      <button onClick={openNew} className="btn btn-primary w-full text-base mb-6">+ Nieuwe Training</button>
      {trainings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">📋</div>
          <p className="font-medium">Nog geen trainingen</p>
          <p className="text-sm mt-1">Maak je eerste training aan</p>
        </div>
      ) : trainings.map(t => (
        <div key={t.id} className="card mb-3 hover:shadow-md transition-shadow cursor-pointer" onClick={() => openView(t)}>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-gray-900">{t.thema || 'Training'}</h3>
              <p className="text-sm text-gray-400 mt-1">{t.datum} • {t.team} • {(t.oefeningen || []).length} oef. • {totalTime(t.oefeningen || [])} min</p>
            </div>
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-lg">{t.team}</span>
          </div>
          <div className="flex gap-2 mt-3" onClick={e => e.stopPropagation()}>
            <button onClick={() => openEdit(t)} className="btn btn-outline text-xs px-3 py-1.5 min-h-0 rounded-xl">✏️ Bewerken</button>
            <button onClick={() => copyTraining(t)} className="btn btn-ghost text-xs px-3 py-1.5 min-h-0 rounded-xl">📋 Kopiëren</button>
            <button onClick={() => deleteTraining(t.id)} className="btn btn-danger text-xs px-3 py-1.5 min-h-0 rounded-xl">🗑️</button>
          </div>
        </div>
      ))}
    </div>
  )

  // VIEW
  if (view === 'view' && viewTraining) {
    let runningTime = 0
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <button onClick={() => setView('list')} className="btn btn-ghost text-sm px-0 min-h-0 mb-4">← Terug naar overzicht</button>
        <div className="card mb-4">
          <h2 className="text-2xl font-extrabold text-gray-900">{viewTraining.thema || 'Training'}</h2>
          <p className="text-gray-400 mt-1">{viewTraining.datum} • {viewTraining.team} • {totalTime(viewTraining.oefeningen || [])} min totaal</p>
        </div>
        {(viewTraining.oefeningen || []).map((o, i) => {
          const ex = exercises.find(e => e.id === o.exId)
          const start = runningTime; runningTime += o.tijd || 0
          return (
            <div key={i} className="card mb-3 border-l-4 border-green-600">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">{ex?.cat}</span>
                <span className="text-xs text-gray-400 font-mono">{start}' – {runningTime}'</span>
              </div>
              <h3 className="font-bold text-gray-900">{i + 1}. {ex?.naam || 'Onbekend'}</h3>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">{ex?.beschrijving}</p>
              {ex?.materiaal && <p className="text-xs text-gray-400 mt-2">🎽 {ex.materiaal}</p>}
              {o.notities && <div className="text-sm bg-amber-50 border border-amber-200 text-amber-700 p-3 rounded-xl mt-2">📝 {o.notities}</div>}
            </div>
          )
        })}
        <div className="flex gap-3 mt-4">
          <button onClick={() => openEdit(viewTraining)} className="btn btn-primary flex-1">✏️ Bewerken</button>
          <button onClick={() => setView('list')} className="btn btn-outline flex-1">← Terug</button>
        </div>
      </div>
    )
  }

  // EDIT VIEW
  return (
    <div className="p-4 max-w-2xl mx-auto">
      <button onClick={() => setView('list')} className="btn btn-ghost text-sm px-0 min-h-0 mb-4">← Terug naar overzicht</button>
      <h2 className="text-2xl font-extrabold text-gray-900 mb-4">{editId ? 'Training bewerken' : 'Nieuwe training'}</h2>
      <div className="card mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Datum</label>
        <input type="date" value={current.datum || ''} onChange={e => setCurrent({ ...current, datum: e.target.value })} />
        <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-4">Team</label>
        <select value={current.team || 'MO13'} onChange={e => setCurrent({ ...current, team: e.target.value })}>
          <option value="MO13">MO13</option>
          <option value="JO10-4">JO10-4</option>
        </select>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-4">Thema</label>
        <input type="text" value={current.thema || ''} onChange={e => setCurrent({ ...current, thema: e.target.value })} placeholder="bijv. Positiespel, Afwerken..." />
      </div>

      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-gray-900">Oefeningen</h3>
        <button onClick={() => { setShowPicker(true); setPickerFilter('Alle'); setPickerSearch('') }} className="btn btn-outline text-sm px-4 py-2 min-h-0 rounded-xl">+ Toevoegen</button>
      </div>

      {(current.oefeningen || []).length === 0 ? (
        <div className="text-center py-12 text-gray-400 card">
          <div className="text-4xl mb-3">📝</div>
          <p className="font-medium">Voeg oefeningen toe</p>
        </div>
      ) : (current.oefeningen || []).map((o, i) => {
        const ex = exercises.find(e => e.id === o.exId)
        return (
          <div key={i} className="card mb-3 border-l-4 border-green-500">
            <div className="flex gap-3 items-start">
              <div className="flex flex-col gap-1 pt-1">
                <button onClick={() => moveExercise(i, -1)} className="text-gray-300 hover:text-green-600 text-base leading-none transition-colors">▲</button>
                <button onClick={() => moveExercise(i, 1)} className="text-gray-300 hover:text-green-600 text-base leading-none transition-colors">▼</button>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-gray-900">{ex?.naam || 'Onbekend'}</span>
                  <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-lg font-semibold">{ex?.cat}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm text-gray-500">⏱️</span>
                  <input type="number" value={o.tijd} onChange={e => updateExTime(i, parseInt(e.target.value) || 0)} className="w-16 p-2 text-center text-sm rounded-xl" min="1" max="120" />
                  <span className="text-sm text-gray-400">min</span>
                </div>
                <textarea value={o.notities || ''} onChange={e => updateExNotes(i, e.target.value)} placeholder="Notities..." className="mt-2 text-sm p-2.5 min-h-[40px] rounded-xl" />
              </div>
              <button onClick={() => removeExercise(i)} className="text-gray-300 hover:text-red-500 text-lg transition-colors">✕</button>
            </div>
          </div>
        )
      })}

      <div className="bg-green-600 text-white p-4 rounded-2xl text-center font-bold mt-4 sticky bottom-4 shadow-lg">
        Totale tijd: {totalTime(current.oefeningen || [])} min
      </div>
      <button onClick={save} className="btn btn-primary w-full text-base mt-4">💾 Opslaan</button>

      {/* Picker Modal */}
      {showPicker && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center" onClick={() => setShowPicker(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-extrabold text-lg text-gray-900">Oefening toevoegen</h2>
              <button onClick={() => setShowPicker(false)} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">✕</button>
            </div>
            <input type="text" value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} placeholder="🔍 Zoek oefening..." className="mb-4" />
            <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
              {cats.map(c => (
                <button key={c} onClick={() => setPickerFilter(c)} className={`px-4 py-2 rounded-full text-xs font-bold border-2 whitespace-nowrap transition-all ${c === pickerFilter ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-500 border-gray-200 hover:border-green-400'}`}>{c}</button>
              ))}
            </div>
            {filteredPicker.map(ex => (
              <div key={ex.id} onClick={() => addExercise(ex)} className="card mb-2 border-l-4 border-green-500 cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]">
                <div className="text-xs font-bold text-green-600 uppercase">{ex.cat}</div>
                <div className="font-bold text-sm text-gray-900 mt-0.5">{ex.naam}</div>
                <div className="text-xs text-gray-400 flex gap-3 mt-1"><span>⏱️ {ex.duur} min</span><span>👥 {ex.spelers}+</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
