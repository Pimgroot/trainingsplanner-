'use client'
import { useRef, useState, useEffect, useCallback } from 'react'
import type { Exercise } from '@/lib/types'

interface CanvasObject {
  type: 'player' | 'line'
  color?: string
  x?: number
  y?: number
  num?: number
  lineType?: string
  points?: { x: number; y: number }[]
}

export default function FieldTab({ exercises }: { exercises: Exercise[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fieldType, setFieldType] = useState<'full' | 'half'>('full')
  const [tool, setTool] = useState('select')
  const [objects, setObjects] = useState<CanvasObject[]>([])
  const [undoStack, setUndoStack] = useState<CanvasObject[][]>([])
  const [nextNum, setNextNum] = useState({ red: 1, blue: 1 })
  const isDrawing = useRef(false)
  const drawPoints = useRef<{ x: number; y: number }[]>([])
  const selectedPlayer = useRef<number | null>(null)
  const dragging = useRef(false)

  const getPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const pushUndo = useCallback(() => {
    setUndoStack(prev => [...prev.slice(-30), JSON.parse(JSON.stringify(objects))])
  }, [objects])

  const drawField = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const w = canvas.width / (window.devicePixelRatio || 1)
    const h = canvas.height / (window.devicePixelRatio || 1)

    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1)

    // Green background
    ctx.fillStyle = '#388e3c'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2

    if (fieldType === 'full') {
      const m = 20
      const fw = w - 2 * m, fh = h - 2 * m
      ctx.strokeRect(m, m, fw, fh)
      ctx.beginPath(); ctx.moveTo(w / 2, m); ctx.lineTo(w / 2, h - m); ctx.stroke()
      ctx.beginPath(); ctx.arc(w / 2, h / 2, fh * 0.15, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill()
      const paW = fw * 0.17, paH = fh * 0.44
      ctx.strokeRect(m, h / 2 - paH / 2, paW, paH)
      ctx.strokeRect(w - m - paW, h / 2 - paH / 2, paW, paH)
    } else {
      const m = 20
      const fw = w - 2 * m, fh = h - 2 * m
      ctx.strokeRect(m, m, fw, fh)
      ctx.beginPath(); ctx.arc(w / 2, m, fh * 0.2, 0, Math.PI); ctx.stroke()
      const paW = fw * 0.55, paH = fh * 0.3
      ctx.strokeRect(w / 2 - paW / 2, h - m - paH, paW, paH)
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffeb3b'
      const goalW = fw * 0.15
      ctx.strokeRect(w / 2 - goalW / 2, h - m, goalW, 8)
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2
    }

    // Draw objects
    objects.forEach((obj, i) => {
      if (obj.type === 'line' && obj.points && obj.points.length > 1) {
        ctx.beginPath()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 2.5
        ctx.setLineDash([])
        if (obj.lineType === 'run') { ctx.setLineDash([8, 6]); ctx.strokeStyle = '#ffeb3b' }
        else if (obj.lineType === 'dribble') { ctx.strokeStyle = '#ff9800' }
        else if (obj.lineType === 'shot') { ctx.strokeStyle = '#f44336'; ctx.lineWidth = 3 }
        ctx.moveTo(obj.points[0].x, obj.points[0].y)
        for (let j = 1; j < obj.points.length; j++) ctx.lineTo(obj.points[j].x, obj.points[j].y)
        ctx.stroke()
        ctx.setLineDash([])
      } else if (obj.type === 'player') {
        ctx.beginPath()
        ctx.arc(obj.x!, obj.y!, 14, 0, Math.PI * 2)
        ctx.fillStyle = obj.color === 'red' ? '#e53935' : '#1e88e5'
        ctx.fill()
        ctx.strokeStyle = selectedPlayer.current === i ? '#ffeb3b' : '#fff'
        ctx.lineWidth = selectedPlayer.current === i ? 3 : 2
        ctx.stroke()
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 11px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(obj.num), obj.x!, obj.y!)
      }
    })

    ctx.restore()
  }, [objects, fieldType])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement!
    const dpr = window.devicePixelRatio || 1
    const w = parent.clientWidth
    const h = w * 0.714
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    drawField()
  }, [drawField])

  const onDown = (e: React.PointerEvent) => {
    const pos = getPos(e)
    if (tool === 'select') {
      for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i]
        if (obj.type === 'player') {
          const dx = pos.x - obj.x!, dy = pos.y - obj.y!
          if (Math.sqrt(dx * dx + dy * dy) < 18) {
            selectedPlayer.current = i
            dragging.current = true
            return
          }
        }
      }
    } else if (tool === 'playerRed' || tool === 'playerBlue') {
      pushUndo()
      const color = tool === 'playerRed' ? 'red' : 'blue'
      const key = color === 'red' ? 'red' : 'blue'
      const num = nextNum[key]
      setNextNum({ ...nextNum, [key]: num + 1 })
      setObjects([...objects, { type: 'player', color, x: pos.x, y: pos.y, num }])
    } else if (tool === 'eraser') {
      for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i]
        if (obj.type === 'player') {
          const dx = pos.x - obj.x!, dy = pos.y - obj.y!
          if (Math.sqrt(dx * dx + dy * dy) < 18) {
            pushUndo()
            const newObjs = [...objects]; newObjs.splice(i, 1); setObjects(newObjs)
            return
          }
        }
      }
    } else {
      isDrawing.current = true
      drawPoints.current = [pos]
    }
  }

  const onMove = (e: React.PointerEvent) => {
    const pos = getPos(e)
    if (dragging.current && selectedPlayer.current !== null) {
      const newObjs = [...objects]
      newObjs[selectedPlayer.current] = { ...newObjs[selectedPlayer.current], x: pos.x, y: pos.y }
      setObjects(newObjs)
    } else if (isDrawing.current) {
      drawPoints.current.push(pos)
    }
  }

  const onUp = () => {
    if (dragging.current) {
      dragging.current = false
      selectedPlayer.current = null
    }
    if (isDrawing.current && drawPoints.current.length > 1) {
      pushUndo()
      setObjects([...objects, { type: 'line', lineType: tool, points: [...drawPoints.current] }])
    }
    isDrawing.current = false
    drawPoints.current = []
  }

  const undo = () => {
    if (undoStack.length === 0) return
    setObjects(undoStack[undoStack.length - 1])
    setUndoStack(undoStack.slice(0, -1))
  }

  const clear = () => {
    if (!confirm('Wissen?')) return
    pushUndo()
    setObjects([])
    setNextNum({ red: 1, blue: 1 })
  }

  const savePNG = () => {
    const canvas = canvasRef.current!
    const link = document.createElement('a')
    link.download = 'veldtekening.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const tools = [
    { id: 'select', label: '👆 Selecteer' },
    { id: 'playerRed', label: '🔴 Speler' },
    { id: 'playerBlue', label: '🔵 Speler' },
    { id: 'pass', label: '➖ Pas' },
    { id: 'run', label: '⬜ Loop' },
    { id: 'dribble', label: '〰️ Dribbel' },
    { id: 'shot', label: '➡️ Schot' },
    { id: 'eraser', label: '🧹 Wis' },
  ]

  return (
    <div className="p-4">
      <div className="flex gap-2 mb-2">
        <button onClick={() => setFieldType('full')} className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 ${fieldType === 'full' ? 'bg-lsvv text-white border-lsvv' : 'bg-white text-gray-500 border-gray-200'}`}>Heel veld</button>
        <button onClick={() => setFieldType('half')} className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 ${fieldType === 'half' ? 'bg-lsvv text-white border-lsvv' : 'bg-white text-gray-500 border-gray-200'}`}>Half veld</button>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full block touch-none"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
        />
        <div className="flex gap-1.5 p-2 flex-wrap bg-gray-50 border-t border-gray-200">
          {tools.map(t => (
            <button key={t.id} onClick={() => setTool(t.id)} className={`px-2.5 py-1.5 border-2 rounded-lg text-xs font-semibold transition-all ${tool === t.id ? 'border-lsvv bg-lsvv-pale text-lsvv' : 'border-gray-200 bg-white'}`}>{t.label}</button>
          ))}
        </div>
        <div className="flex gap-2 p-2 flex-wrap">
          <button onClick={undo} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">↩️ Ongedaan</button>
          <button onClick={clear} className="btn btn-secondary btn-small px-3 py-1.5 text-xs rounded-lg">🗑️ Wissen</button>
          <button onClick={savePNG} className="btn btn-primary btn-small px-3 py-1.5 text-xs rounded-lg">📸 PNG opslaan</button>
        </div>
      </div>
    </div>
  )
}
