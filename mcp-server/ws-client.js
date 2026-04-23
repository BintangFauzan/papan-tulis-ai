// Konstanta
const WS_URL = 'ws://localhost:3001'
const RECONNECT_DELAY = 2000

let ws = null
let messageQueue = []
let reconnectTimer = null

function connect() {
  ws = new WebSocket(WS_URL)

  ws.onopen = () => {
    console.error('[MCP-WS] Connected to WebSocket server')
    // Flush queue
    messageQueue.forEach(msg => ws.send(msg))
    messageQueue = []
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  ws.onclose = () => {
    console.error(`[MCP-WS] Disconnected. Reconnecting in ${RECONNECT_DELAY}ms...`)
    reconnectTimer = setTimeout(connect, RECONNECT_DELAY)
  }

  ws.onerror = (err) => {
    console.error('[MCP-WS] Error:', err.message)
  }
}

export function sendEvent(type, data = {}) {
  const message = JSON.stringify({ type, data })
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(message)
  } else {
    messageQueue.push(message)
  }
}

// Mulai connect saat module di-import
connect()