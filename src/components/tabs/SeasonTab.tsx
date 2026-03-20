'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Training, SeasonBlock } from '@/lib/types'

interface Props { trainings: Training[]; seasonBlocks: SeasonBlock[]; setSeasonBlocks: (b: SeasonBlock[]) => void; userId: string }

export default function SeasonTab({ trainings, seasonBlocks, setSeasonBlocks, userId }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [editBlock, setEditBlock] = useState<Partial<SeasonBlock>>({})
  const [startWeek, setStartWeek] = useState(1)
  const [numWeeks, setNumWeeks] = useState(20)

  const openAdd = () => { setEditBlock({ theme: '', start_week: 1, end_week: 6, team: 'Beide' }); setShowAdd(true) }
  const openEdit = (b: SeasonBlock) => { setEditBlock({ ...b }); setShowAdd(true) }

  const saveBlock = async () => {
    if (!editBlock.theme?.trim()) return
    const data = { user_id: userId, theme: editBlock.theme || '', start_week: editBlock.start_week || 1, end_week: editBlock.end_week || 6, team: editBlock.team || 'Beide' }
    if (editBlock.id) {
      const { data: updated } = await supabase.from('season_blocks').update(data).eq('id', editBlock.id).select().single()
      if (updated) setSeasonBlocks(seasonBlocks.map(b => b.id === editBlock.id ? updated : b))
    } else {
      const { data: created } = await supabase.from('season_blocks').insert(data).select().single()
      if (created) setSeasonBlocks([...seasonBlocks, created])
    }
    setShowAdd(false)
  }

  const deleteBlock = async (id: string) => {
    if (!confirm('Blok verwijderen?')) return
    await supabase.from('season_blocks').delete().eq('id', id)
    setSeasonBlocks(seasonBlocks.filter(b => b.id !== id))
  }

  const weeks = Array.from({ length: numWeeks }, (_, i) => startWeek + i)

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-gray-900">Seizoensplanner</h2>
        <p className="text-gray-400 text-sm mt-1">Plan je seizoen met thema-blokken</p>
      </div>

      <button onClick={openAdd} className="btn btn-primary w-full mb-4">+ Nieuw thema-blok</button>

      {seasonBlocks.length === 0 ? (
        <div className="text-center py-12 text-gray-400 card mb-6">
          <div className="text-4xl mb-3">📅</div>
          <p className="font-medium">Nog geen thema-blokken</p>
        </div>
      ) : seasonBlocks.map(b => (
        <div key={b.id} className="card mb-3 border-l-4 border-green-500">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-gray-900">🎯 {b.theme}</h3>
              <p className="text-sm text-gray-400 mt-0.5">Week {b.start_week} – {b.end_week} • {b.team}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(b)} className="btn btn-outline text-xs px-3 py-1 min-h-0 rounded-xl">✏️</button>
              <button onClick={() => deleteBlock(b.id)} className="btn btn-danger text-xs px-3 py-1 min-h-0 rounded-xl">🗑️</button>
            </div>
          </div>
        </div>
      ))}

      <h3 className="font-bold text-gray-900 mt-6 mb-3">Weekoverzicht</h3>
      <div className="card">
        <div className="flex gap-4 items-center mb-4">
          <div>
            <label className="text-xs font-semibold text-gray-500">Start</label>
            <input type="number" value={startWeek} onChange={e => setStartWeek(parseInt(e.target.value) || 1)} className="w-20 p-2 text-center text-sm rounded-xl mt-1" min={1} max={52} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500">Weken</label>
            <input type="number" value={numWeeks} onChange={e => setNumWeeks(parseInt(e.target.value) || 20)} className="w-20 p-2 text-center text-sm rounded-xl mt-1" min={1} max={52} />
          </div>
        </div>
        {weeks.map(w => {
          const weekBlocks = seasonBlocks.filter(b => w >= b.start_week && w <= b.end_week)
          return (
            <div key={w} className="flex items-stretch gap-3 py-2.5 border-b border-gray-100 last:border-0">
              <div className="min-w-[48px] font-bold text-sm text-green-600 flex items-center justify-center">W{w}</div>
              <div className="flex-1 min-w-0">
                {weekBlocks.length > 0 && <div className="text-xs text-gray-500 mb-1">{weekBlocks.map(b => `🎯 ${b.theme} (${b.team})`).join(', ')}</div>}
                <div className="flex flex-wrap gap-1">
                  {trainings.filter(t => { if (!t.datum) return false; const d = new Date(t.datum); const onejan = new Date(d.getFullYear(), 0, 1); return Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7) === w }).map(t => (
                    <span key={t.id} className="text-[0.7rem] bg-green-50 text-green-700 px-2 py-0.5 rounded-lg font-medium">{t.thema || 'Training'}</span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-extrabold text-lg text-gray-900">{editBlock.id ? 'Blok bewerken' : 'Nieuw thema-blok'}</h2>
              <button onClick={() => setShowAdd(false)} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">✕</button>
            </div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Thema</label>
            <input type="text" value={editBlock.theme || ''} onChange={e => setEditBlock({ ...editBlock, theme: e.target.value })} placeholder="bijv. Positiespel" />
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Startweek</label><input type="number" value={editBlock.start_week || 1} onChange={e => setEditBlock({ ...editBlock, start_week: parseInt(e.target.value) || 1 })} min={1} max={52} /></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Eindweek</label><input type="number" value={editBlock.end_week || 6} onChange={e => setEditBlock({ ...editBlock, end_week: parseInt(e.target.value) || 6 })} min={1} max={52} /></div>
            </div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-4">Team</label>
            <select value={editBlock.team || 'Beide'} onChange={e => setEditBlock({ ...editBlock, team: e.target.value })}>
              <option value="Beide">Beide teams</option><option value="MO13">MO13</option><option value="JO10-4">JO10-4</option>
            </select>
            <button onClick={saveBlock} className="btn btn-primary w-full text-base mt-6">💾 Opslaan</button>
          </div>
        </div>
      )}
    </div>
  )
}
