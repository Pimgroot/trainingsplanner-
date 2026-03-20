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

  const openNew = () => {
    setCurrent({ datum: new Date().toISOString().split('T')[0], team: 'MO13', thema: '', oefeningen: [] })
    setEditId(null)
    setView('edit')
  }

  const openEdit = (t: Training) => {
    setCurrent({ ...t })
    setEditId(t.id)
    setView('edit')
  }

  const openView = (t: Training) => {
    setViewTraining(t)
    setView('view')
  }

  const addExercise = (ex: Exercise) => {
    const oef = [...(current.oefeningen || []), { exId: ex.id, tijd: ex.duur, notities: '' }]
    setCurrent({ ...current, oefeningen: oef })
    setShowPicker(false)
  }

  const removeExercise = (idx: number) => {
    const oef = [...(current.oefeningen || [])]
    oef.splice(idx, 1)
    setCurrent({ ...current, oefeningen: oef })
  }

  const updateExTime = (idx: number, tijd: number) => {
    const oef = [...(current.oefeningen || [])]
    oef[idx] = { ...oef[idx], tijd }
    setCurrent({ ...current, oefeningen: oef })
  }

  const updateExNotes = (idx: number, notities: string) => {
    const oef = [...(current.oefeningen || [])]
    oef[idx] = { ...oef[idx], notities }
    setCurrent({ ...current, oefeningen: oef })
  }

  const moveExercise = (idx: number, dir: -1 | 1) => {
    const oef = [...(current.oefeningen || [])]
    const newIdx = idx + dir
    if (newIdx < 0 || newIdx >= oef.length) return
    ;[oef[idx], oef[newIdx]] = [oef[newIdx], oef[idx]]
    setCurrent({ ...current, oefeningen: oef })
  }

  const save = async () => {
    const data = {
      user_id: userId,
      datum: current.datum || new Date().toISOString().split('T')[0],
      team: current.team || 'MO13',
      thema: current.thema || '',
      oefeningen: current.oefeningen || [],
    }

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
    const copy = { user_id: userId, datum: t.datum, team: t.team, thema: (t.thema || '') + ' (kopie)', oefeningen: t.oefeningen }
    const { data: created } = await supabase.from('trainings').insert(copy).select().single()
    if (created) setTrainings([created, ...trainings])
  }

  const totalTime = (oef: TrainingExercise[]) => oef.reduce((s, o) => s + (o.tijd || 0), 0)

  const filteredPickerExercises = exercises.filter(e => {
    if (pickerFilter !== 'Alle' && e.cat !== pickerFilter) return false
    if (pickerSearch && !e.naam.toLowerCase().includes(pickerSearch.toLowerCase())) return false
    return true
  })

  // LIST VIEW
  if (view === 'list') return (
    <div className="p-4">
      <button onClick={openNew} className="btn btn-primary w-full py-3 rounded-xl text-base mb-4">➕ Nieuwe Training</button>
      <h3 className="font-bold text-gray-700 mb-3">Opgeslagen trainingen</h3>
      {trainings.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <div className="text-5xl mb-3">📋</div>
          <p>Nog geen trainingen aangemaakt</p>
        </div>
      ) : trainings.map(t => (
        <div key={t.id} className="bg-white rounded-xl shadow p-4 mb-3 border-l-4 border-lsvv">
          <div className="font-bold">{t.thema || 'Training'}</div>
          <div className="text-xs text-gray-500 mt-1">{t.datum} • {t.team} • {(t.oefeningen || []).length} oef. • {totalTime(t.oefeningen || [])} min</div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <button onClick={() => openView(t)} className="btn btn-primary btn-small px-3 py-1.5 text-xs rounded-lg">👁️ Bekijken</button>
            <button onClick={() => openEdit(t)} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">✏️ Bewerken</button>
            <button onClick={() => copyTraining(t)} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">📋 Kopiëren</button>
            <button onClick={() => deleteTraining(t.id)} className="btn btn-danger btn-small px-3 py-1.5 text-xs rounded-lg">🗑️</button>
          </div>
        </div>
      ))}
    </div>
  )

  // VIEW
  if (view === 'view' && viewTraining) {
    let runningTime = 0
    return (
      <div className="p-4">
        <button onClick={() => setView('list')} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg mb-3">← Terug</button>
        <div className="bg-white rounded-xl shadow p-4 mb-3">
          <h2 className="text-xl font-bold text-lsvv-dark">{viewTraining.thema || 'Training'}</h2>
          <div className="text-sm text-gray-500 mt-1">{viewTraining.datum} • {viewTraining.team} • {totalTime(viewTraining.oefeningen || [])} min</div>
        </div>
        {(viewTraining.oefeningen || []).map((o, i) => {
          const ex = exercises.find(e => e.id === o.exId)
          const start = runningTime
          runningTime += o.tijd || 0
          return (
            <div key={i} className="bg-white rounded-xl shadow p-4 mb-2 border-l-4 border-lsvv">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-lsvv bg-lsvv-pale px-2 py-0.5 rounded-lg">{ex?.cat}</span>
                <span className="text-xs text-gray-500">{start}'-{runningTime}'</span>
              </div>
              <div className="font-bold mt-1">{i + 1}. {ex?.naam || 'Onbekend'}</div>
              <div className="text-sm text-gray-600 mt-1">{ex?.beschrijving}</div>
              {ex?.materiaal && <div className="text-xs text-gray-500 mt-1">🎽 {ex.materiaal}</div>}
              {o.notities && <div className="text-xs bg-orange-50 text-orange-700 p-2 rounded-lg mt-2">📝 {o.notities}</div>}
            </div>
          )
        })}
        <div className="flex gap-2 mt-4">
          <button onClick={() => openEdit(viewTraining)} className="btn btn-primary flex-1 py-3 rounded-xl">✏️ Bewerken</button>
        </div>
      </div>
    )
  }

  // EDIT VIEW
  return (
    <div className="p-4">
      <button onClick={() => setView('list')} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg mb-3">← Terug</button>
      <div className="bg-white rounded-xl shadow p-4 mb-3">
        <label className="block text-xs font-semibold text-gray-500 mb-1">Datum</label>
        <input type="date" value={current.datum || ''} onChange={e => setCurrent({ ...current, datum: e.target.value })} />
        <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Team</label>
        <select value={current.team || 'MO13'} onChange={e => setCurrent({ ...current, team: e.target.value })}>
          <option value="MO13">MO13</option>
          <option value="JO10-4">JO10-4</option>
        </select>
        <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Thema</label>
        <input type="text" value={current.thema || ''} onChange={e => setCurrent({ ...current, thema: e.target.value })} placeholder="bijv. Positiespel, Afwerken..." />
      </div>

      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-gray-700">Oefeningen</h3>
        <button onClick={() => { setShowPicker(true); setPickerFilter('Alle'); setPickerSearch('') }} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">➕ Toevoegen</button>
      </div>

      {(current.oefeningen || []).length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <div className="text-4xl mb-2">📝</div>
          <p>Voeg oefeningen toe</p>
        </div>
      ) : (current.oefeningen || []).map((o, i) => {
        const ex = exercises.find(e => e.id === o.exId)
        return (
          <div key={i} className="bg-white rounded-xl shadow p-3 mb-2 flex gap-2 items-start border-l-4 border-lsvv-light">
            <div className="flex flex-col gap-1">
              <button onClick={() => moveExercise(i, -1)} className="text-gray-300 hover:text-gray-600 text-lg leading-none">▲</button>
              <button onClick={() => moveExercise(i, 1)} className="text-gray-300 hover:text-gray-600 text-lg leading-none">▼</button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm">{ex?.naam || 'Onbekend'} <span className="text-xs font-normal bg-lsvv-pale text-lsvv px-1.5 py-0.5 rounded">{ex?.cat}</span></div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm">⏱️</span>
                <input type="number" value={o.tijd} onChange={e => updateExTime(i, parseInt(e.target.value) || 0)} className="w-16 p-1.5 text-center text-sm" min="1" max="120" />
                <span className="text-sm text-gray-500">min</span>
              </div>
              <textarea value={o.notities || ''} onChange={e => updateExNotes(i, e.target.value)} placeholder="Notities..." className="mt-2 text-sm p-2 min-h-[40px]" />
            </div>
            <button onClick={() => removeExercise(i)} className="text-red-500 text-lg px-1">✕</button>
          </div>
        )
      })}

      <div className="bg-lsvv text-white p-3 rounded-xl text-center font-bold mt-3 sticky bottom-0">
        Totale tijd: {totalTime(current.oefeningen || [])} min
      </div>
      <button onClick={save} className="btn btn-primary w-full py-3 rounded-xl text-base mt-3">💾 Opslaan</button>

      {/* Exercise Picker Modal */}
      {showPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={() => setShowPicker(false)}>
          <div className="bg-white rounded-t-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 animate-[slideUp_0.3s_ease]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Oefening toevoegen</h2>
              <button onClick={() => setShowPicker(false)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-lg">✕</button>
            </div>
            <input type="text" value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} placeholder="🔍 Zoek..." className="mb-3" />
            <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
              {cats.map(c => (
                <button key={c} onClick={() => setPickerFilter(c)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 whitespace-nowrap transition-all ${c === pickerFilter ? 'bg-lsvv text-white border-lsvv' : 'bg-white text-gray-500 border-gray-200'}`}>{c}</button>
              ))}
            </div>
            {filteredPickerExercises.map(ex => (
              <div key={ex.id} onClick={() => addExercise(ex)} className="bg-white rounded-xl shadow p-3 mb-2 border-l-4 border-lsvv cursor-pointer active:scale-[0.98] transition-transform">
                <div className="text-xs font-bold text-lsvv uppercase">{ex.cat}</div>
                <div className="font-bold text-sm">{ex.naam}</div>
                <div className="text-xs text-gray-500 flex gap-3">
                  <span>⏱️ {ex.duur} min</span>
                  <span>👥 {ex.spelers}+</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
