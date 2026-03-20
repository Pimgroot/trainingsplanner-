'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Training, SeasonBlock } from '@/lib/types'

interface Props {
  trainings: Training[]
  seasonBlocks: SeasonBlock[]
  setSeasonBlocks: (b: SeasonBlock[]) => void
  userId: string
}

export default function SeasonTab({ trainings, seasonBlocks, setSeasonBlocks, userId }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [editBlock, setEditBlock] = useState<Partial<SeasonBlock>>({})
  const [startWeek, setStartWeek] = useState(1)
  const [numWeeks, setNumWeeks] = useState(20)

  const openAdd = () => {
    setEditBlock({ theme: '', start_week: 1, end_week: 6, team: 'Beide' })
    setShowAdd(true)
  }

  const openEdit = (b: SeasonBlock) => {
    setEditBlock({ ...b })
    setShowAdd(true)
  }

  const saveBlock = async () => {
    if (!editBlock.theme?.trim()) return
    const data = {
      user_id: userId,
      theme: editBlock.theme || '',
      start_week: editBlock.start_week || 1,
      end_week: editBlock.end_week || 6,
      team: editBlock.team || 'Beide',
    }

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
    <div className="p-4">
      <button onClick={openAdd} className="btn btn-primary btn-small px-3 py-1.5 text-xs rounded-lg mb-3">➕ Nieuw thema-blok</button>

      {seasonBlocks.length === 0 ? (
        <div className="text-center py-8 text-gray-400 mb-4">
          <div className="text-4xl mb-2">📅</div>
          <p>Nog geen thema-blokken</p>
        </div>
      ) : seasonBlocks.map(b => (
        <div key={b.id} className="bg-white rounded-xl shadow p-3 mb-2 border-l-4 border-lsvv-light">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-bold text-sm text-lsvv-dark">🎯 {b.theme}</div>
              <div className="text-xs text-gray-500">Week {b.start_week} – {b.end_week} • {b.team}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(b)} className="btn btn-secondary btn-small px-2 py-1 text-xs rounded-lg">✏️</button>
              <button onClick={() => deleteBlock(b.id)} className="btn btn-danger btn-small px-2 py-1 text-xs rounded-lg">🗑️</button>
            </div>
          </div>
        </div>
      ))}

      <h3 className="font-bold text-gray-700 mt-4 mb-2">Weekoverzicht</h3>
      <div className="bg-white rounded-xl shadow p-3 mb-3">
        <div className="flex gap-3 items-center mb-3">
          <label className="text-xs font-semibold text-gray-500 whitespace-nowrap">Start week:</label>
          <input type="number" value={startWeek} onChange={e => setStartWeek(parseInt(e.target.value) || 1)} className="w-16 p-1.5 text-center text-sm" min={1} max={52} />
          <label className="text-xs font-semibold text-gray-500 whitespace-nowrap">Aantal:</label>
          <input type="number" value={numWeeks} onChange={e => setNumWeeks(parseInt(e.target.value) || 20)} className="w-16 p-1.5 text-center text-sm" min={1} max={52} />
        </div>

        {weeks.map(w => {
          const weekBlocks = seasonBlocks.filter(b => w >= b.start_week && w <= b.end_week)
          const weekTrainings = trainings.filter(t => {
            if (!t.datum) return false
            const d = new Date(t.datum)
            const onejan = new Date(d.getFullYear(), 0, 1)
            const weekNum = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7)
            return weekNum === w
          })
          return (
            <div key={w} className="flex items-stretch gap-2 py-2 border-b border-gray-100">
              <div className="min-w-[50px] font-bold text-xs text-lsvv flex items-center justify-center">W{w}</div>
              <div className="flex-1 min-w-0">
                {weekBlocks.length > 0 && (
                  <div className="text-xs text-gray-500 mb-1">{weekBlocks.map(b => `🎯 ${b.theme} (${b.team})`).join(', ')}</div>
                )}
                <div className="flex flex-wrap gap-1">
                  {weekTrainings.map(t => (
                    <span key={t.id} className="text-[0.7rem] bg-lsvv-pale text-lsvv-dark px-2 py-0.5 rounded-lg">{t.thema || 'Training'} - {t.team}</span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add/Edit Block Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-t-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{editBlock.id ? 'Blok bewerken' : 'Nieuw thema-blok'}</h2>
              <button onClick={() => setShowAdd(false)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">✕</button>
            </div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Thema</label>
            <input type="text" value={editBlock.theme || ''} onChange={e => setEditBlock({ ...editBlock, theme: e.target.value })} placeholder="bijv. Positiespel" />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Startweek</label>
            <input type="number" value={editBlock.start_week || 1} onChange={e => setEditBlock({ ...editBlock, start_week: parseInt(e.target.value) || 1 })} min={1} max={52} />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Eindweek</label>
            <input type="number" value={editBlock.end_week || 6} onChange={e => setEditBlock({ ...editBlock, end_week: parseInt(e.target.value) || 6 })} min={1} max={52} />
            <label className="block text-xs font-semibold text-gray-500 mb-1 mt-3">Team</label>
            <select value={editBlock.team || 'Beide'} onChange={e => setEditBlock({ ...editBlock, team: e.target.value })}>
              <option value="Beide">Beide teams</option>
              <option value="MO13">MO13</option>
              <option value="JO10-4">JO10-4</option>
            </select>
            <button onClick={saveBlock} className="btn btn-primary w-full py-3 rounded-xl mt-4">💾 Opslaan</button>
          </div>
        </div>
      )}
    </div>
  )
}
