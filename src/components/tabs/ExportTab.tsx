'use client'
import { supabase } from '@/lib/supabase'
import type { Exercise, Training, SeasonBlock } from '@/lib/types'

interface Props {
  exercises: Exercise[]; trainings: Training[]; seasonBlocks: SeasonBlock[]
  setExercises: (e: Exercise[]) => void; setTrainings: (t: Training[]) => void; setSeasonBlocks: (b: SeasonBlock[]) => void
  userId: string
}

export default function ExportTab({ exercises, trainings, seasonBlocks, setExercises, setTrainings, setSeasonBlocks, userId }: Props) {
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ exercises, trainings, seasonBlocks, exportDate: new Date().toISOString(), version: '2.0' }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.download = `trainingsplanner-${new Date().toISOString().split('T')[0]}.json`; a.href = URL.createObjectURL(blob); a.click()
  }

  const importJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (data.exercises?.length) { const { data: imp } = await supabase.from('exercises').insert(data.exercises.map((ex: any) => ({ ...ex, user_id: userId, id: undefined }))).select(); if (imp) setExercises([...exercises, ...imp]) }
      if (data.trainings?.length) { const { data: imp } = await supabase.from('trainings').insert(data.trainings.map((t: any) => ({ ...t, user_id: userId, id: undefined }))).select(); if (imp) setTrainings([...trainings, ...imp]) }
      if (data.seasonBlocks?.length) { const { data: imp } = await supabase.from('season_blocks').insert(data.seasonBlocks.map((b: any) => ({ ...b, user_id: userId, id: undefined }))).select(); if (imp) setSeasonBlocks([...seasonBlocks, ...imp]) }
      alert('Data geïmporteerd!')
    } catch { alert('Ongeldig bestand') }
    e.target.value = ''
  }

  const printTraining = (t: Training) => {
    const totalMin = (t.oefeningen || []).reduce((s, o) => s + (o.tijd || 0), 0)
    let rt = 0
    const rows = (t.oefeningen || []).map((o, i) => {
      const ex = exercises.find(e => e.id === o.exId); const start = rt; rt += o.tijd || 0
      return `<tr><td style="padding:10px;border-bottom:1px solid #eee;font-weight:700;color:#16a34a">${i+1}</td><td style="padding:10px;border-bottom:1px solid #eee;font-family:monospace">${start}'-${rt}'</td><td style="padding:10px;border-bottom:1px solid #eee"><b>${ex?.naam||'?'}</b><br><span style="font-size:13px;color:#666">${ex?.beschrijving||''}</span>${o.notities?'<br><span style="color:#d97706;font-size:13px">📝 '+o.notities+'</span>':''}</td><td style="padding:10px;border-bottom:1px solid #eee">${o.tijd} min</td></tr>`
    }).join('')
    const w = window.open('', '_blank')!
    w.document.write(`<html><head><title>${t.thema}</title><style>body{font-family:system-ui;padding:30px;max-width:800px;margin:0 auto}table{width:100%;border-collapse:collapse}th{background:#16a34a;color:#fff;padding:10px;text-align:left;font-size:14px}@media print{body{padding:10px}}</style></head><body><h1 style="color:#16a34a;font-size:24px">⚽ ${t.thema||'Training'}</h1><p style="color:#888;margin-bottom:20px">${t.datum} • ${t.team} • ${(t.oefeningen||[]).length} oefeningen • ${totalMin} minuten</p><table><thead><tr><th>#</th><th>Tijd</th><th>Oefening</th><th>Duur</th></tr></thead><tbody>${rows}</tbody></table><div style="background:#16a34a;color:#fff;padding:12px;border-radius:12px;text-align:center;margin-top:20px;font-weight:700">Totaal: ${totalMin} minuten</div><p style="color:#ccc;text-align:center;margin-top:20px;font-size:12px">Trainingsplanner</p></body></html>`)
    w.document.close(); setTimeout(() => w.print(), 500)
  }

  const resetData = async () => {
    if (!confirm('ALLE data wissen?') || !confirm('Weet je het zeker?')) return
    await supabase.from('exercises').delete().eq('user_id', userId)
    await supabase.from('trainings').delete().eq('user_id', userId)
    await supabase.from('season_blocks').delete().eq('user_id', userId)
    setExercises([]); setTrainings([]); setSeasonBlocks([])
    alert('Alle data gewist')
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-gray-900">Delen & Export</h2>
        <p className="text-gray-400 text-sm mt-1">Exporteer, importeer en print trainingen</p>
      </div>

      <div className="card mb-4">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><span className="text-green-600">📤</span> Exporteren</h3>
        <button onClick={exportJSON} className="btn btn-primary w-full">💾 Export alles als JSON</button>
      </div>

      {trainings.length > 0 && (
        <div className="card mb-4">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><span className="text-green-600">🖨️</span> Training printen</h3>
          {trainings.map(t => (
            <div key={t.id} onClick={() => printTraining(t)} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors mb-1">
              <div>
                <div className="font-semibold text-sm text-gray-900">{t.thema || 'Training'}</div>
                <div className="text-xs text-gray-400">{t.datum} • {t.team}</div>
              </div>
              <span className="text-green-600 text-lg">→</span>
            </div>
          ))}
        </div>
      )}

      <div className="card mb-4">
        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><span className="text-green-600">📥</span> Importeren</h3>
        <label className="btn btn-outline w-full cursor-pointer text-center block">
          📂 Importeer JSON
          <input type="file" accept=".json" onChange={importJSON} className="hidden" />
        </label>
      </div>

      <div className="card border-red-200">
        <h3 className="font-bold text-red-600 mb-3">⚠️ Gevarenzone</h3>
        <button onClick={resetData} className="btn btn-danger w-full">🗑️ Alle data wissen</button>
      </div>
    </div>
  )
}
