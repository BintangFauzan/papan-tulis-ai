import { useRef, useState, useEffect } from 'react'
import useWebSocket from '../hooks/useWebSocket'
import useCanvas from '../hooks/useCanvas'
import StatusBar from './StatusBar'

export default function Whiteboard() {
  const canvasRef = useRef(null)
  const strokeHistoryRef = useRef([])
  const [strokeCount, setStrokeCount] = useState(0)
  const [lastEvent, setLastEvent] = useState(null)

  const { isConnected, lastEvent: wsEvent } = useWebSocket()
  const { drawStroke, clearCanvas, writeText, replayStrokes } = useCanvas(canvasRef)

  // Canvas sizing
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      replayStrokes(strokeHistoryRef.current)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  // Handle WebSocket events
  useEffect(() => {
    if (!wsEvent) return
    setLastEvent(wsEvent)

    switch (wsEvent.type) {
      case 'draw_stroke':
        strokeHistoryRef.current.push(wsEvent.data)
        setStrokeCount(prev => prev + 1)
        drawStroke(
          wsEvent.data.points,
          wsEvent.data.color,
          wsEvent.data.width,
          wsEvent.data.opacity,
          false // animated: false
        )
        break

      case 'clear_canvas':
        strokeHistoryRef.current = []
        setStrokeCount(0)
        clearCanvas()
        break

      case 'write_text':
        writeText(
          wsEvent.data.x,
          wsEvent.data.y,
          wsEvent.data.text,
          wsEvent.data.fontSize,
          wsEvent.data.color
        )
        break

      case 'undo_last':
        strokeHistoryRef.current.pop()
        setStrokeCount(prev => Math.max(0, prev - 1))
        clearCanvas()
        replayStrokes(strokeHistoryRef.current)
        break

      case 'replay':
        strokeHistoryRef.current = wsEvent.data.strokes || []
        setStrokeCount(strokeHistoryRef.current.length)
        replayStrokes(strokeHistoryRef.current)
        break
    }
  }, [wsEvent, drawStroke, clearCanvas, writeText, replayStrokes])

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'white' }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      <StatusBar
        isConnected={isConnected}
        lastEvent={lastEvent}
        strokeCount={strokeCount}
      />
    </div>
  )
}