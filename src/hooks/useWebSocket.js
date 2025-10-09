import { useState, useEffect, useRef, useCallback } from 'react'

export const useWebSocket = (url, options = {}) => {
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState(null)
  const [lastMessage, setLastMessage] = useState(null)
  const reconnectTimeoutRef = useRef(null)
  const reconnectAttempts = useRef(0)
  const pingIntervalRef = useRef(null)
  const maxReconnectAttempts = options.maxReconnectAttempts || 3
  const reconnectInterval = options.reconnectInterval || 5000
  const pingInterval = options.pingInterval || 30000 // 30 seconds

  const connect = useCallback(() => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      return
    }

    try {
      const ws = new WebSocket(url)
      
      ws.onopen = () => {
        console.log('WebSocket connected:', url)
        setIsConnected(true)
        setError(null)
        reconnectAttempts.current = 0
        
        // Start ping interval to keep connection alive
        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }))
          }
        }, pingInterval)
        
        // Send initial connection message
        if (options.onConnect) {
          options.onConnect(ws)
        }
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          setLastMessage(data)
          
          if (options.onMessage) {
            options.onMessage(data, ws)
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err)
          setError('Failed to parse message')
        }
      }

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        setIsConnected(false)
        
        // Clear ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current)
          pingIntervalRef.current = null
        }
        
        if (options.onDisconnect) {
          options.onDisconnect(event)
        }

        // Attempt to reconnect if not a manual close
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++
          console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`)
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setError('WebSocket connection error')
        
        if (options.onError) {
          options.onError(error)
        }
      }

      setSocket(ws)
    } catch (err) {
      console.error('Failed to create WebSocket:', err)
      setError('Failed to create WebSocket connection')
    }
  }, [url, options])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current)
      pingIntervalRef.current = null
    }

    if (socket) {
      socket.close(1000, 'Manual disconnect')
      setSocket(null)
    }
    
    setIsConnected(false)
    reconnectAttempts.current = 0
  }, [socket])

  const sendMessage = useCallback((message) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      if (typeof message === 'string') {
        socket.send(message)
      } else {
        socket.send(JSON.stringify(message))
      }
    } else {
      console.warn('WebSocket is not connected. Cannot send message:', message)
    }
  }, [socket])

  const sendBinary = useCallback((data) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(data)
    } else {
      console.warn('WebSocket is not connected. Cannot send binary data')
    }
  }, [socket])

  // Auto-connect on mount
  useEffect(() => {
    if (url && !socket) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [url]) // Remove connect and disconnect from dependencies to prevent reconnection loops

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      disconnect()
    }
  }, [disconnect])

  return {
    socket,
    isConnected,
    error,
    lastMessage,
    connect,
    disconnect,
    sendMessage,
    sendBinary
  }
}
