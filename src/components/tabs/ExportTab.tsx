'use client'
import { supabase } from '@/lib/supabase'
import type { Exercise, Training, SeasonBlock } from '@/lib/types'

interface Props {
  exercises: Exercise[]
  trainings: Training[]
  seasonBlocks: SeasonBlock[]
  setExercises: (e: Exercise[]) => void
  setTrainings: (t: Training[]) => void
  setSeasonBlocks: (b: SeasonBlock[]) => void
  userId: string
}

export default function ExportTab({ exercises, trainings, seasonBlocks, setExercises, setTrainings, setSeasonBlocks, userId }: Props) {

  const exportJSON = () => {
    const data = { exercises, trainings, seasonBlocks, exportDate: new Date().toISOString(), version: '2.0' }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.download = `lsvv-trainingen-${new Date().toISOString().split('T')[0]}.json`
    a.href = URL.createObjectURL(blob)
    a.click()
  }

  const importJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (data.exercises?.length) {
        const exs = data.exercises.map((ex: any) => ({ ...ex, user_id: userId, id: undefined }))
        const { data: imported } = await supabase.from('exercises').insert(exs).select()
        if (imported) setExercises([...exercises, ...imported])
      }
      if (data.trainings?.length) {
        const trs = data.trainings.map((t: any) => ({ ...t, user_id: userId, id: undefined }))
        const { data: imported } = await supabase.from('trainings').insert(trs).select()
        if (imported) setTrainings([...trainings, ...imported])
      }
      if (data.seasonBlocks?.length) {
        const sbs = data.seasonBlocks.map((b: any) => ({ ...b, user_id: userId, id: undefined }))
        const { data: imported } = await supabase.from('season_blocks').insert(sbs).select()
        if (imported) setSeasonBlocks([...seasonBlocks, ...imported])
      }
      alert('Data geïmporteerd!')
    } catch {
      alert('Ongeldig JSON bestand')
    }
    e.target.value = ''
  }

  const exportTrainingPDF = (t: Training) => {
    const totalMin = (t.oefeningen || []).reduce((s, o) => s + (o.tijd || 0), 0)
    let runningTime = 0
    const rows = (t.oefeningen || []).map((o, i) => {
      const ex = exercises.find(e => e.id === o.exId)
      const start = runningTime
      runningTime += o.tijd || 0
      return `<tr>
        <td style="padding:8px;border-bottom:1px solid #ddd;font-weight:700">${i + 1}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd">${start}'-${runningTime}'</td>
        <td style="padding:8px;border-bottom:1px solid #ddd"><b>${ex?.naam || '?'}</b><br><span style="font-size:12px;color:#666">${ex?.beschrijving || ''}</span>${o.notities ? '<br><span style="color:#e65100;font-size:12px">📝 ' + o.notities + '</span>' : ''}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd">${ex?.cat || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd">${o.tijd} min</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;font-size:12px">${ex?.materiaal || ''}</td>
      </tr>`
    }).join('')

    const w = window.open('', '_blank')!
    w.document.write(`<html><head><title>Training ${t.thema || ''}</title><style>body{font-family:system-ui;padding:20px}table{width:100%;border-collapse:collapse}th{background:#2e7d32;color:#fff;padding:8px;text-align:left}@media print{body{padding:0}}</style></head><body>
      <h1 style="color:#2e7d32">⚽ ${t.thema || 'Training'}</h1>
      <p>${t.datum} • ${t.team} • ${(t.oefeningen || []).length} oefeningen • ${totalMin} minuten</p>
      <table><thead><tr><th>#</th><th>Tijd</th><th>Oefening</th><th>Categorie</th><th>Duur</th><th>Materiaal</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin-top:20px;color:#999;font-size:12px">LSVV Trainingsplanner</p></body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 500)
  }

  const resetData = async () => {
    if (!confirm('ALLE data wissen?')) return
    if (!confirm('Weet je het zeker?')) return
    await supabase.from('exercises').delete().eq('user_id', userId)
    await supabase.from('trainings').delete().eq('user_id', userId)
    await supabase.from('season_blocks').delete().eq('user_id', userId)
    setExercises([])
    setTrainings([])
    setSeasonBlocks([])
    alert('Alle data gewist')
  }

  return (
    <div className="p-4">
      <div className="mb-6">
        <h3 className="font-bold text-gray-700 mb-3">📤 Exporteren</h3>
        <div className="flex flex-col gap-2">
          <button onClick={exportJSON} className="btn btn-primary w-full py-3 rounded-xl">💾 Export alles als JSON</button>
        </div>
      </div>

      {trainings.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-3">📄 Training printen/PDF</h3>
          {trainings.map(t => (
            <div key={t.id} onClick={() => exportTrainingPDF(t)} className="bg-white rounded-xl shadow p-3 mb-2 border-l-4 border-lsvv cursor-pointer active:scale-[0.98] transition-transform">
              <div className="font-bold text-sm">{t.thema || 'Training'}</div>
              <div className="text-xs text-gray-500">{t.datum} • {t.team}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mb-6">
        <h3 className="font-bold text-gray-700 mb-3">📥 Importeren</h3>
        <label className="btn btn-secondary w-full py-3 rounded-xl cursor-pointer text-center block">
          📂 Importeer JSON
          <input type="file" accept=".json" onChange={importJSON} className="hidden" />
        </label>
      </div>

      <div>
        <h3 className="font-bold text-gray-700 mb-3">⚠️ Gegevens</h3>
        <button onClick={resetData} className="btn btn-danger w-full py-3 rounded-xl">🗑️ Alle data wissen</button>
      </div>
    </div>
  )
}
