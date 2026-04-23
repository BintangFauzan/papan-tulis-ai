import { useState, useRef, useEffect } from 'react'

export default function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [lastEvent, setLastEvent] = useState(null)
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)

  const connect = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return

    wsRef.current = new WebSocket('ws://localhost:3001')

    wsRef.current.onopen = () => {
      setIsConnected(true)
      console.log('[WS] Connected')
    }

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        console.log('[WS] Received event:', data.type)
        setLastEvent(data)
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
      }
    }

    wsRef.current.onclose = () => {
      setIsConnected(false)
      console.log('[WS] Disconnected, retrying...')
      reconnectTimeoutRef.current = setTimeout(connect, 3000)
    }

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  useEffect(() => {
    connect()

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [])

  return { isConnected, lastEvent }
}