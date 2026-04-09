import { useEffect, useRef, useCallback } from 'react'

type WSMessage = Record<string, unknown>

interface UseWebSocketOptions {
  onMessage: (msg: WSMessage) => void
  enabled?: boolean
}

export function useWebSocket(slug: string | null, { onMessage, enabled = true }: UseWebSocketOptions) {
  const ws = useRef<WebSocket | null>(null)
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const connect = useCallback(() => {
    if (!slug || !enabled) return
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const host = window.location.hostname === 'localhost'
      ? 'localhost:8000'
      : window.location.host
    ws.current = new WebSocket(`${protocol}://${host}/api/queue/ws/${slug}`)

    ws.current.onmessage = (e) => {
      try {
        onMessage(JSON.parse(e.data))
      } catch { /* ignore */ }
    }

    ws.current.onclose = () => {
      // Reconnect after 3 seconds
      setTimeout(connect, 3000)
    }

    // Keep-alive ping every 25s
    pingRef.current = setInterval(() => {
      if (ws.current?.readyState === WebSocket.OPEN) {
        ws.current.send('ping')
      }
    }, 25000)
  }, [slug, enabled, onMessage])

  useEffect(() => {
    connect()
    return () => {
      ws.current?.close()
      if (pingRef.current) clearInterval(pingRef.current)
    }
  }, [connect])
}
