'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Exercise } from '@/lib/types'

interface Props {
  exercises: Exercise[]
  setExercises: (e: Exercise[]) => void
  userId: string
}

export default function DatabaseTab({ exercises, setExercises, userId }: Props) {
  const [filter, setFilter] = useState('Alle')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showDetail, setShowDetail] = useState<Exercise | null>(null)
  const [editEx, setEditEx] = useState<Partial<Exercise>>({})

  const cats = ['Alle', 'Warming-up', 'Techniek', 'Positiespel', 'Partijvorm', 'Afwerken', 'Cooling-down']

  const filtered = exercises.filter(e => {
    if (filter !== 'Alle' && e.cat !== filter) return false
    if (search && !e.naam.toLowerCase().includes(search.toLowerCase()) && !e.beschrijving?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const openAdd = () => {
    setEditEx({ naam: '', cat: 'Warming-up', beschrijving: '', duur: 10, spelers: 6, materiaal: '', variaties: [] })
    setShowAdd(true)
  }

  const openEditEx = (ex: Exercise) => {
    setEditEx({ ...ex })
    setShowDetail(null)
    setShowAdd(true)
  }

  const saveExercise = async () => {
    if (!editEx.naam?.trim()) return
    const data = {
      user_id: userId,
      naam: editEx.naam || '',
      cat: editEx.cat || 'Warming-up',
      beschrijving: editEx.beschrijving || '',
      duur: editEx.duur || 10,
      spelers: editEx.spelers || 6,
      materiaal: editEx.materiaal || '',
      variaties: editEx.variaties || [],
      is_default: false,
    }

    if (editEx.id) {
      const { data: updated } = await supabase.from('exercises').update(data).eq('id', editEx.id).select().single()
      if (updated) setExercises(exercises.map(e => e.id === editEx.id ? updated : e))
    } else {
      const { data: created } = await supabase.from('exercises').insert(data).select().single()
      if (created) setExercises([...exercises, created])
    }
    setShowAdd(false)
  }

  const deleteExercise = async (id: string) => {
    if (!confirm('Oefening verwijderen?')) return
    await supabase.from('exercises').delete().eq('id', id)
    setExercises(exercises.filter(e => e.id !== id))
    setShowDetail(null)
  }

  return (
    <div className="p-4">
      <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Zoek oefening..." className="mb-3" />
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 whitespace-nowrap transition-all ${c === filter ? 'bg-lsvv text-white border-lsvv' : 'bg-white text-gray-500 border-gray-200'}`}>{c}</button>
        ))}
      </div>
      <button onClick={openAdd} className="btn btn-primary btn-small px-3 py-1.5 text-xs rounded-lg mb-3">➕ Nieuwe oefening</button>

      {filtered.map(ex => (
        <div key={ex.id} onClick={() => setShowDetail(ex)} className="bg-white rounded-xl shadow p-3 mb-2 border-l-4 border-lsvv cursor-pointer active:scale-[0.98] transition-transform">
          <div className="text-xs font-bold text-lsvv uppercase">{ex.cat}</div>
          <div className="font-bold text-sm">{ex.naam}</div>
          <div className="text-xs text-gray-500 flex gap-3 mt-1">
            <span>⏱️ {ex.duur} min</span>
            <span>👥 {ex.spelers}+</span>
            <span>🏷️ {ex.materiaal || '—'}</span>
          </div>
          <div className="text-xs text-gray-600 mt-1 line-clamp-2">{ex.beschrijving}</div>
        </div>
      ))}

      {/* Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={() => setShowDetail(null)}>
          <div className="bg-white rounded-t-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{showDetail.naam}</h2>
              <button onClick={() => setShowDetail(null)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">✕</button>
            </div>
            <span className="text-xs font-bold text-lsvv bg-lsvv-pale px-2 py-1 rounded-lg">{showDetail.cat}</span>
            <p className="mt-3 text-sm leading-relaxed">{showDetail.beschrijving}</p>
            <div className="flex gap-4 mt-3 text-sm">
              <span>⏱️ <strong>{showDetail.duur} min</strong></span>
              <span>👥 <strong>{showDetail.spelers}+</strong></span>
            </div>
            <p className="text-sm mt-2"><strong>Materiaal:</strong> {showDetail.materiaal || 'Geen'}</p>
            {showDetail.variaties?.length > 0 && (
              <div className="mt-2">
                <strong className="text-sm">Variaties:</strong>
                <ul className="list-disc pl-5 text-sm mt-1">
                  {showDetail.variaties.map((v, i) => <li key={i}>{v}</li>)}
                </ul>
              </div>
            )}
            <div className="flex gap-2 mt-4">
              <button onClick={() => openEditEx(showDetail)} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">✏️ Bewerken</button>
              <button onClick={() => deleteExercise(showDetail.id)} className="btn btn-danger btn-small px-3 py-1.5 text-xs rounded-lg">🗑️ Verwijderen</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-t-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{editEx.id ? 'Oefening bewerken' : 'Nieuwe oefening'}</h2>
              <button onClick={() => setShowAdd(false)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">✕</button>
            </div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Naam</label>
            <input type="text" value={editEx.naam || ''} onChange={e => setEditEx({ ...editEx, naam: e.target.value })} />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Categorie</label>
            <select value={editEx.cat || 'Warming-up'} onChange={e => setEditEx({ ...editEx, cat: e.target.value })}>
              {cats.filter(c => c !== 'Alle').map(c => <option key={c}>{c}</option>)}
            </select>
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Beschrijving</label>
            <textarea value={editEx.beschrijving || ''} onChange={e => setEditEx({ ...editEx, beschrijving: e.target.value })} className="min-h-[60px]" />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Duur (min)</label>
            <input type="number" value={editEx.duur || 10} onChange={e => setEditEx({ ...editEx, duur: parseInt(e.target.value) || 10 })} />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Aantal spelers (min)</label>
            <input type="number" value={editEx.spelers || 6} onChange={e => setEditEx({ ...editEx, spelers: parseInt(e.target.value) || 6 })} />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Materiaal</label>
            <input type="text" value={editEx.materiaal || ''} onChange={e => setEditEx({ ...editEx, materiaal: e.target.value })} placeholder="bijv. Ballen, pionnen, hesjes" />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Variaties (één per regel)</label>
            <textarea value={(editEx.variaties || []).join('\n')} onChange={e => setEditEx({ ...editEx, variaties: e.target.value.split('\n').filter(v => v.trim()) })} className="min-h-[60px]" />
            <button onClick={saveExercise} className="btn btn-primary w-full py-3 rounded-xl mt-4">💾 Opslaan</button>
          </div>
        </div>
      )}
    </div>
  )
}
