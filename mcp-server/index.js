import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { sendEvent } from './ws-client.js'

// State internal
let state = {
  currentColor: '#333333',
  currentBrushSize: 3,
  currentOpacity: 1.0,
  strokeHistory: []
}

const server = new McpServer({
  name: 'ai-whiteboard',
  version: '1.0.0'
})

// Register tools
server.tool('draw_stroke', 'Draw a freehand stroke on the whiteboard canvas. Use relative coordinates where (0,0) is top-left and (1,1) is bottom-right.', {
  points: z.array(z.object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1)
  })).min(2),
  color: z.string().optional(),
  width: z.number().optional(),
  opacity: z.number().optional()
}, async ({ points, color, width, opacity }) => {
  try {
    const strokeData = {
      id: `stroke_${Date.now()}`,
      points,
      color: color || state.currentColor,
      width: width || state.currentBrushSize,
      opacity: opacity !== undefined ? opacity : state.currentOpacity
    }
    state.strokeHistory.push(strokeData)
    sendEvent('draw_stroke', strokeData)
    console.error(`[MCP] Drew stroke with ${points.length} points`)
    return {
      content: [{
        type: 'text',
        text: `Drew stroke with ${points.length} points. Total strokes: ${state.strokeHistory.length}`
      }]
    }
  } catch (error) {
    console.error(`[MCP] Error in draw_stroke: ${error.message}`)
    throw error
  }
})

server.tool('clear_canvas', 'Clear the entire whiteboard canvas. All strokes will be removed.', {}, async () => {
  state.strokeHistory = []
  sendEvent('clear_canvas', {})
  return {
    content: [{ type: 'text', text: 'Canvas cleared.' }]
  }
})

server.tool('set_brush', 'Set the active brush properties before drawing. Call this before draw_stroke to change color or size.', {
  color: z.string().optional(),
  size: z.number().optional(),
  opacity: z.number().optional()
}, async ({ color, size, opacity }) => {
  if (color) state.currentColor = color
  if (size) state.currentBrushSize = size
  if (opacity !== undefined) state.currentOpacity = opacity
  sendEvent('set_brush', { color: state.currentColor, size: state.currentBrushSize, opacity: state.currentOpacity })
  return {
    content: [{
      type: 'text',
      text: `Brush set — color: ${state.currentColor}, size: ${state.currentBrushSize}, opacity: ${state.currentOpacity}`
    }]
  }
})

server.tool('write_text', 'Write text at a specific position on the whiteboard.', {
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  text: z.string(),
  fontSize: z.number().optional(),
  color: z.string().optional()
}, async ({ x, y, text, fontSize, color }) => {
  const textData = {
    x,
    y,
    text,
    fontSize: fontSize || 24,
    color: color || state.currentColor
  }
  sendEvent('write_text', textData)
  return {
    content: [{ type: 'text', text: `Written text: "${text}" at (${x}, ${y})` }]
  }
})

server.tool('undo_last', 'Undo the last drawing action on the whiteboard.', {}, async () => {
  if (state.strokeHistory.length === 0) {
    return { content: [{ type: 'text', text: 'Nothing to undo.' }] }
  }
  state.strokeHistory.pop()
  sendEvent('undo_last', {})
  return {
    content: [{
      type: 'text',
      text: `Undone. Remaining strokes: ${state.strokeHistory.length}`
    }]
  }
})

server.tool('get_canvas_info', 'Get current canvas state: stroke count and active brush settings. Call this to check drawing progress.', {}, async () => {
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        strokeCount: state.strokeHistory.length,
        currentColor: state.currentColor,
        currentBrushSize: state.currentBrushSize,
        currentOpacity: state.currentOpacity
      }, null, 2)
    }]
  }
})

// Start server
async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('[MCP] AI Whiteboard MCP server running on stdio')
}

main().catch(console.error)