import { z } from 'zod'

const tools = [
  {
    name: 'draw_stroke',
    description: 'Draw a freehand stroke on the whiteboard canvas. Use relative coordinates where (0,0) is top-left and (1,1) is bottom-right.',
    inputSchema: z.object({
      points: z.array(z.object({
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1)
      })).min(2),
      color: z.string().optional(),
      width: z.number().optional(),
      opacity: z.number().optional()
    })
  },
  {
    name: 'clear_canvas',
    description: 'Clear the entire whiteboard canvas. All strokes will be removed.',
    inputSchema: z.object({})
  },
  {
    name: 'set_brush',
    description: 'Set the active brush properties before drawing. Call this before draw_stroke to change color or size.',
    inputSchema: z.object({
      color: z.string().optional(),
      size: z.number().optional(),
      opacity: z.number().optional()
    })
  },
  {
    name: 'write_text',
    description: 'Write text at a specific position on the whiteboard.',
    inputSchema: z.object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      text: z.string(),
      fontSize: z.number().optional(),
      color: z.string().optional()
    })
  },
  {
    name: 'undo_last',
    description: 'Undo the last drawing action on the whiteboard.',
    inputSchema: z.object({})
  },
  {
    name: 'get_canvas_info',
    description: 'Get current canvas state: stroke count and active brush settings. Call this to check drawing progress.',
    inputSchema: z.object({})
  }
]

export default tools