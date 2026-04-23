import { useRef } from 'react'

export default function useCanvas(canvasRef) {
  const animIndexRef = useRef(0)

  const drawStroke = (points, color = '#333333', width = 3, opacity = 1.0, animated = true) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.globalAlpha = opacity
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (!animated) {
      // Render langsung tanpa animasi
      ctx.beginPath()
      const firstPoint = points[0]
      const pixelX = firstPoint.x * canvas.width
      const pixelY = firstPoint.y * canvas.height
      ctx.moveTo(pixelX, pixelY)

      for (let i = 1; i < points.length; i++) {
        const point = points[i]
        const px = point.x * canvas.width
        const py = point.y * canvas.height
        ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.globalAlpha = 1
      return
    }

    // Animasi: satu segment per frame
    animIndexRef.current = 0

    const animate = () => {
      if (animIndexRef.current >= points.length - 1) {
        ctx.globalAlpha = 1
        return
      }

      ctx.beginPath()
      const startPoint = points[animIndexRef.current]
      const endPoint = points[animIndexRef.current + 1]

      const startX = startPoint.x * canvas.width
      const startY = startPoint.y * canvas.height
      const endX = endPoint.x * canvas.width
      const endY = endPoint.y * canvas.height

      ctx.moveTo(startX, startY)
      ctx.lineTo(endX, endY)
      ctx.stroke()

      animIndexRef.current++
      requestAnimationFrame(animate)
    }

    animate()
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const writeText = (x, y, text, fontSize = 24, color = '#333333') => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const pixelX = x * canvas.width
    const pixelY = y * canvas.height
    ctx.font = `${fontSize}px sans-serif`
    ctx.fillStyle = color
    ctx.globalAlpha = 1
    ctx.fillText(text, pixelX, pixelY)
  }

  const replayStrokes = (strokes) => {
    clearCanvas()
    strokes.forEach(stroke => {
      drawStroke(stroke.points, stroke.color, stroke.width, stroke.opacity, false)
    })
  }

  return { drawStroke, clearCanvas, writeText, replayStrokes }
}