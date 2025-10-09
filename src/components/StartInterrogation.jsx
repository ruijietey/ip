import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Square, Pause, Play, Mic, MicOff, ArrowLeft } from 'lucide-react'
import { useWebSocket } from '../hooks/useWebSocket'

const StartInterrogation = ({ onNavigate }) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [transcript, setTranscript] = useState([])
  const [currentSpeaker, setCurrentSpeaker] = useState('Andi Saputra')
  const [liveTranscription, setLiveTranscription] = useState(true)
  
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const intervalRef = useRef(null)
  const waveformRef = useRef(null)
  const audioContextRef = useRef(null)
  const dataRequestIntervalRef = useRef(null)

  // Real audio analysis for waveform visualization
  const [waveformData, setWaveformData] = useState([])
  const [audioContext, setAudioContext] = useState(null)
  const [analyser, setAnalyser] = useState(null)
  const [dataArray, setDataArray] = useState(null)
  const [animationFrame, setAnimationFrame] = useState(null)
  
  // Apple-style waveform data (rolling buffer)
  const [waveformHistory, setWaveformHistory] = useState([])
  const maxHistoryLength = 200 // Number of data points to keep in history
  
  // WebSocket and backend integration
  const [caseId] = useState('39298') // This would come from props in real app
  const recordingIdRef = useRef(`rec_${Date.now()}`)
  const [serverTranscript, setServerTranscript] = useState([])
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const [audioChunksReceived, setAudioChunksReceived] = useState(0)
  const [lastAudioTime, setLastAudioTime] = useState(null)
  
  // WebSocket connection - memoize the URL to prevent re-renders
  const wsUrl = useMemo(() => 
    `ws://localhost:8000/ws/audio-stream/${caseId}/${recordingIdRef.current}`,
    [caseId]
  )
  
  const { isConnected, error, sendMessage, sendBinary, lastMessage } = useWebSocket(
    wsUrl,
    {
      onConnect: (ws) => {
        console.log('Connected to backend WebSocket')
        setConnectionStatus('connected')
      },
      onDisconnect: (event) => {
        console.log('Disconnected from backend WebSocket')
        setConnectionStatus('disconnected')
      },
      onMessage: (data) => {
        console.log('Received from backend:', data)
        if (data.type === 'transcription_update') {
          setServerTranscript(prev => [...prev, {
            speaker: 'Andi Saputra',
            text: data.text,
            confidence: data.confidence,
            timestamp: data.timestamp
          }])
        }
      },
      onError: (error) => {
        console.error('WebSocket error:', error)
        setConnectionStatus('error')
      }
    }
  )

  // Timer effect for recording duration
  useEffect(() => {
    if (isRecording && !isPaused) {
      console.log('Starting timer...')
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1
          console.log('Timer tick:', newTime)
          return newTime
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        console.log('Clearing timer...')
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRecording, isPaused])

  // Real-time audio analysis for Apple-style waveform visualization
  useEffect(() => {
    console.log('Waveform effect triggered:', { isRecording, isPaused, hasAnalyser: !!analyser, hasDataArray: !!dataArray })
    
    // Stop any existing animation first
    if (animationFrame) {
      cancelAnimationFrame(animationFrame)
      setAnimationFrame(null)
    }
    
    if (isRecording && !isPaused) {
      if (analyser && dataArray) {
        console.log('Starting real audio analysis...')
        // Real audio analysis
        let frameCount = 0
        const updateWaveform = () => {
          if (analyser && dataArray) {
            analyser.getByteFrequencyData(dataArray)
            
            // Calculate more sensitive audio level
            // Use RMS (Root Mean Square) for better sensitivity to sound variations
            const rms = Math.sqrt(dataArray.reduce((sum, value) => sum + value * value, 0) / dataArray.length)
            
            // Apply exponential scaling for more dramatic visual response
            const normalizedLevel = rms / 255
            const exponentialLevel = Math.pow(normalizedLevel, 0.5) // Square root for more sensitivity
            const scaledLevel = Math.min(100, exponentialLevel * 150) // Multiply by 150 for more visual impact
            
            // Add minimum threshold to make quiet sounds more visible
            const finalLevel = Math.max(scaledLevel, 5) // Minimum 5% height for any sound
            
            // Debug logging every 30 frames (about every 0.5 seconds at 60fps)
            if (frameCount % 30 === 0) {
              console.log('Audio level:', finalLevel.toFixed(2), 'RMS:', rms.toFixed(2), 'Normalized:', normalizedLevel.toFixed(3))
            }
            
            // Add to rolling history (update every 5 frames to reduce frequency - about 12 times per second)
            if (frameCount % 5 === 0) {
              setWaveformHistory(prev => {
                const newHistory = [...prev, finalLevel]
                // Keep only the last maxHistoryLength points
                const finalHistory = newHistory.length > maxHistoryLength 
                  ? newHistory.slice(-maxHistoryLength)
                  : newHistory
                
                // Debug logging every 60 frames (about every 1 second)
                if (frameCount % 60 === 0) {
                  console.log('Waveform history length:', finalHistory.length, 'Latest level:', finalLevel.toFixed(2))
                }
                
                return finalHistory
              })
            }
            
            frameCount++
            setAnimationFrame(requestAnimationFrame(updateWaveform))
          }
        }
        
        updateWaveform()
      } else {
        console.log('Starting mock waveform (no analyser)...')
        // Fallback: generate mock waveform data when Web Audio API is not available
        let mockFrameCount = 0
        const updateMockWaveform = () => {
          // Create more dramatic mock levels with varying patterns
          const baseLevel = Math.random() * 80 + 20 // 20-100 range
          const variation = Math.sin(mockFrameCount * 0.1) * 30 // Sine wave variation
          const mockLevel = Math.max(10, Math.min(100, baseLevel + variation)) // 10-100 range
          
          // Debug logging every 30 frames
          if (mockFrameCount % 30 === 0) {
            console.log('Mock audio level:', mockLevel.toFixed(2), 'Base:', baseLevel.toFixed(2))
          }
          
          // Update mock waveform every 15 frames (about 4 times per second)
          if (mockFrameCount % 15 === 0) {
            setWaveformHistory(prev => {
              const newHistory = [...prev, mockLevel]
              return newHistory.length > maxHistoryLength 
                ? newHistory.slice(-maxHistoryLength)
                : newHistory
            })
          }
          
          mockFrameCount++
          setAnimationFrame(requestAnimationFrame(updateMockWaveform))
        }
        
        updateMockWaveform()
      }
    } else {
      console.log('Stopping waveform animation...')
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
        setAnimationFrame(null)
      }
    }

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [isRecording, isPaused, analyser, dataArray, maxHistoryLength])

  const startRecording = async () => {
    try {
      console.log('Starting recording...')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log('Microphone access granted')
      
      // Set up MediaRecorder first with options for frequent data chunks
      const options = {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000
      }
      
      mediaRecorderRef.current = new MediaRecorder(stream, options)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        console.log('🎵 Frontend: Audio data received:', event.data.size, 'bytes')
        console.log('🎵 Frontend: WebSocket connected?', isConnected)
        console.log('🎵 Frontend: WebSocket readyState:', sendBinary ? 'sendBinary available' : 'sendBinary not available')
        
        audioChunksRef.current.push(event.data)
        
        // Stream audio chunk to backend via WebSocket
        if (isConnected && event.data.size > 0) {
          console.log('🎵 Frontend: Sending audio chunk to backend...')
          console.log('🎵 Frontend: WebSocket state before send:', sendBinary ? 'sendBinary available' : 'sendBinary not available')
          
          // Add a small delay to let WebSocket connection stabilize
          setTimeout(() => {
            if (isConnected) {
              sendBinary(event.data)
              setAudioChunksReceived(prev => prev + 1)
              setLastAudioTime(new Date().toLocaleTimeString())
              console.log('🎵 Frontend: Audio chunk sent to backend successfully')
            } else {
              console.log('🎵 Frontend: WebSocket disconnected before sending chunk')
            }
          }, 100) // Small delay to let connection stabilize
        } else {
          console.log('🎵 Frontend: NOT sending audio chunk - isConnected:', isConnected, 'size:', event.data.size)
        }
      }

      mediaRecorderRef.current.onstart = () => {
        console.log('MediaRecorder started')
      }

      mediaRecorderRef.current.onstop = () => {
        console.log('MediaRecorder stopped')
      }

      // Start recording with frequent data chunks for real-time streaming
      try {
        mediaRecorderRef.current.start(100) // Request data every 100ms
        console.log('MediaRecorder started with 100ms timeslice')
      } catch (error) {
        console.log('MediaRecorder start with timeslice failed, trying without:', error)
        mediaRecorderRef.current.start() // Fallback without timeslice
        console.log('MediaRecorder started without timeslice')
      }
      console.log('Setting recording state...')
      setIsRecording(true)
      setIsPaused(false)
      setRecordingTime(0)
      setWaveformData([])
      setWaveformHistory([]) // Clear waveform history for new recording
      console.log('Recording state set, isRecording should be true')
      
      // Set up interval to request data chunks every 200ms as backup
      // Add a small delay to let WebSocket connection stabilize
      setTimeout(() => {
        const dataRequestInterval = setInterval(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            try {
              mediaRecorderRef.current.requestData()
              console.log('🎵 Frontend: Requested data chunk from MediaRecorder')
            } catch (error) {
              console.log('🎵 Frontend: Error requesting data:', error)
            }
          }
        }, 200)
        
        // Store interval reference for cleanup
        dataRequestIntervalRef.current = dataRequestInterval
      }, 1000) // Wait 1 second before starting data requests
      
      // Set up Web Audio API for visualization (after MediaRecorder is working)
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const analyserNode = audioCtx.createAnalyser()
        const source = audioCtx.createMediaStreamSource(stream)
        
        // Configure analyser for more sensitive visualization
        analyserNode.fftSize = 512 // Higher resolution for better sensitivity
        analyserNode.smoothingTimeConstant = 0.3 // Less smoothing for more responsive visualization
        analyserNode.minDecibels = -100 // Lower threshold to catch quieter sounds
        analyserNode.maxDecibels = -30 // Higher ceiling for better range
        
        // Connect audio source to analyser
        source.connect(analyserNode)
        
        // Create data array for frequency analysis
        const bufferLength = analyserNode.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)
        
        // Store references
        audioContextRef.current = audioCtx
        setAudioContext(audioCtx)
        setAnalyser(analyserNode)
        setDataArray(dataArray)
        
        console.log('Web Audio API setup complete')
      } catch (audioError) {
        console.warn('Web Audio API setup failed, continuing without visualization:', audioError)
        // Continue without visualization if Web Audio API fails
      }
      
    } catch (error) {
      console.error('Error starting recording:', error)
      alert(`Could not access microphone: ${error.message}`)
    }
  }

  const stopRecording = () => {
    console.log('Stopping recording...')
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsPaused(false)
      
      // Notify backend that recording is stopping
      if (isConnected) {
        sendMessage({
          type: 'stop_recording',
          recording_id: recordingIdRef.current,
          case_id: caseId
        })
        console.log('Stop recording message sent to backend')
      }
      
      // Stop waveform animation immediately
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
        setAnimationFrame(null)
        console.log('Waveform animation stopped')
      }
      
      // Clear data request interval
      if (dataRequestIntervalRef.current) {
        clearInterval(dataRequestIntervalRef.current)
        dataRequestIntervalRef.current = null
        console.log('Data request interval cleared')
      }
      
      // Clean up Web Audio API safely
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          audioContextRef.current.close()
          console.log('AudioContext closed successfully')
        } catch (error) {
          console.warn('Error closing AudioContext:', error)
        }
        audioContextRef.current = null
        setAudioContext(null)
      }
      setAnalyser(null)
      setDataArray(null)
      
      // Stop all audio tracks
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => {
          console.log('Stopping audio track:', track.kind)
          track.stop()
        })
      }
      console.log('Recording stopped successfully')
    }
  }

  const togglePause = () => {
    console.log('Toggle pause, current state:', isPaused, 'MediaRecorder state:', mediaRecorderRef.current?.state)
    if (isPaused) {
      // Resume recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.resume()
        console.log('Recording resumed')
      }
      setIsPaused(false)
    } else {
      // Pause recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.pause()
        console.log('Recording paused')
      }
      
      // Stop waveform animation when pausing
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
        setAnimationFrame(null)
        console.log('Waveform animation paused')
      }
      
      // Pause data request interval when pausing
      if (dataRequestIntervalRef.current) {
        clearInterval(dataRequestIntervalRef.current)
        dataRequestIntervalRef.current = null
        console.log('Data request interval paused')
      }
      
      setIsPaused(true)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const addTranscriptEntry = (speaker, text) => {
    const newEntry = {
      id: Date.now(),
      speaker,
      text,
      timestamp: recordingTime,
      timeFormatted: formatTime(recordingTime)
    }
    setTranscript(prev => [...prev, newEntry])
  }

  const switchSpeaker = () => {
    setCurrentSpeaker(prev => prev === 'Andi Saputra' ? 'Rizky Pratama' : 'Andi Saputra')
  }

  // Mock live transcription simulation
  useEffect(() => {
    if (isRecording && liveTranscription && Math.random() < 0.1) {
      const mockTexts = [
        "Okay, let's start from the beginning.",
        "At what time did you arrive at the building?",
        "Around... I think it was 7:15 PM.",
        "I parked out front, checked my phone.",
        "Did you see anyone else when you went in?",
        "There was a guy by the elevator.",
        "I didn't get a good look at him.",
        "He was wearing a hoodie, kind of hunched over."
      ]
      
      const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)]
      addTranscriptEntry(currentSpeaker, randomText)
    }
  }, [isRecording, liveTranscription, currentSpeaker, recordingTime])

  // Cleanup effect for component unmount only
  useEffect(() => {
    return () => {
      console.log('Component unmounting, cleaning up...')
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          audioContextRef.current.close()
          console.log('AudioContext closed on unmount')
        } catch (error) {
          console.warn('Error closing AudioContext on unmount:', error)
        }
        audioContextRef.current = null
      }
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, []) // Empty dependency array - only run on mount/unmount

  const handleFinishRecording = () => {
    stopRecording()
    // Navigate to review transcript with the recorded data
    const caseData = {
      id: '39298',
      title: 'Case 39298',
      creator: 'Andi Saputra',
      createdOn: new Date().toISOString()
    }
    const recordingData = {
      id: '1202002',
      transcript,
      duration: recordingTime,
      audioData: audioChunksRef.current
    }
    onNavigate('review-transcript', caseData, recordingData)
  }

  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #fef3c7 100%)',
      minHeight: '100vh',
      padding: '24px'
    }}>
      <div className="card">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => onNavigate('home')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#6b7280'
              }}
            >
              <ArrowLeft size={20} />
              Back
            </button>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>
              Recording of Transcript
            </h1>
          </div>
          <div style={{ 
            fontSize: '14px', 
            color: '#6b7280',
            fontWeight: '500'
          }}>
            Case 39298 #Recording 1202002
          </div>
        </div>

        {/* Audio Recorder Interface */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>
              Audio Recorder
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={liveTranscription}
                  onChange={(e) => setLiveTranscription(e.target.checked)}
                  style={{ margin: 0 }}
                />
                Live Transcription
              </label>
            </div>
          </div>

          {/* Apple-Style Waveform Visualization */}
          <div 
            ref={waveformRef}
            className="waveform"
            style={{ 
              height: '80px',
              position: 'relative',
              overflow: 'hidden',
              background: 'linear-gradient(90deg, #f8fafc 0%, #f1f5f9 100%)',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Center line indicator */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '0',
                width: '2px',
                height: '100%',
                backgroundColor: isRecording ? '#ef4444' : '#d1d5db',
                transform: 'translateX(-50%)',
                zIndex: 10,
                boxShadow: isRecording ? '0 0 8px rgba(239, 68, 68, 0.5)' : 'none'
              }}
            />
            
            {/* Waveform bars container */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                width: '100%',
                position: 'relative',
                padding: '0 8px'
              }}
            >
              {waveformHistory.length > 0 ? (
                waveformHistory.map((level, index) => {
                  const isCurrent = index === waveformHistory.length - 1
                  const distanceFromCenter = Math.abs(index - (waveformHistory.length - 1))
                  const opacity = Math.max(0.3, 1 - (distanceFromCenter / 50)) // Fade older data
                  
                  return (
                    <div
                      key={index}
                      style={{
                        position: 'absolute',
                        left: `${50 + (index - (waveformHistory.length - 1)) * 2}%`, // Position relative to center
                        transform: 'translateX(-50%)',
                        width: '3px', // Slightly wider for better visibility
                        height: `${Math.max(8, level)}%`, // Minimum 8px height for better visibility
                        minHeight: '8px',
                        background: isCurrent 
                          ? `linear-gradient(180deg, #ef4444 0%, #dc2626 100%)` // Red for current
                          : isRecording 
                            ? `linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)` // Blue for history
                            : '#e5e7eb',
                        borderRadius: '2px', // More rounded for better appearance
                        opacity: Math.max(0.4, opacity), // Higher minimum opacity
                        transition: isCurrent ? 'none' : 'height 0.05s ease-out', // Faster transition
                        zIndex: isCurrent ? 5 : 1,
                        boxShadow: isCurrent 
                          ? '0 0 4px rgba(239, 68, 68, 0.6)' // Glow effect for current bar
                          : level > 50 
                            ? '0 0 2px rgba(59, 130, 246, 0.4)' // Subtle glow for high levels
                            : 'none'
                      }}
                    />
                  )
                })
              ) : (
                // Show placeholder when not recording
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '2px',
                    height: '20%',
                    background: '#e5e7eb',
                    borderRadius: '1px'
                  }}
                />
              )}
            </div>
            
            {/* Recording indicator and sensitivity meter */}
            {isRecording && (
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  color: '#ef4444',
                  fontWeight: '600'
                }}
              >
                <div
                  style={{
                    width: '6px',
                    height: '6px',
                    backgroundColor: '#ef4444',
                    borderRadius: '50%',
                    animation: 'pulse 1s ease-in-out infinite'
                  }}
                />
                LIVE
                
                {/* Sensitivity meter */}
                {waveformHistory.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '10px',
                      color: '#6b7280'
                    }}
                  >
                    <div
                      style={{
                        width: '20px',
                        height: '4px',
                        backgroundColor: '#e5e7eb',
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, waveformHistory[waveformHistory.length - 1] || 0)}%`,
                          height: '100%',
                          backgroundColor: waveformHistory[waveformHistory.length - 1] > 50 
                            ? '#ef4444' 
                            : '#3b82f6',
                          transition: 'width 0.1s ease-out'
                        }}
                      />
                    </div>
                    <span>{Math.round(waveformHistory[waveformHistory.length - 1] || 0)}%</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Recording Controls */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            gap: '24px',
            marginTop: '24px'
          }}>
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="btn btn-danger"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  padding: '12px 24px',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                <Mic size={20} />
                Start Recording
              </button>
            ) : (
              <>
                <button
                  onClick={stopRecording}
                  className="btn btn-danger"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    padding: '12px 24px',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                >
                  <Square size={20} />
                  Stop Recording
                </button>
                
                <button
                  onClick={togglePause}
                  className="btn btn-secondary"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    padding: '12px 24px',
                    fontSize: '16px'
                  }}
                >
                  {isPaused ? <Play size={20} /> : <Pause size={20} />}
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
              </>
            )}
          </div>

          {/* Recording Status and Timer */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            gap: '16px',
            marginTop: '16px'
          }}>
            {isRecording && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                color: '#ef4444',
                fontWeight: '600'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#ef4444',
                  borderRadius: '50%',
                  animation: 'pulse 1s ease-in-out infinite'
                }} />
                RECORDING
              </div>
            )}
            <div style={{ 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: '#374151',
              fontFamily: 'monospace'
            }}>
              {formatTime(recordingTime)}
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: '#6b7280',
              marginTop: '4px'
            }}>
            </div>
          </div>
        </div>

        {/* Connection Status */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <div className={`w-3 h-3 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            Connection Status
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">WebSocket:</span> 
              <span className={`ml-2 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div>
              <span className="font-medium">Audio Chunks:</span> 
              <span className="ml-2 text-blue-600">{audioChunksReceived}</span>
            </div>
            <div>
              <span className="font-medium">Last Audio:</span> 
              <span className="ml-2 text-gray-600">{lastAudioTime || 'None'}</span>
            </div>
            <div>
              <span className="font-medium">Status:</span> 
              <span className="ml-2 text-gray-600">{connectionStatus}</span>
            </div>
          </div>
        </div>

        {/* Live Transcription Display */}
        {liveTranscription && (
          <div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>
                Live Transcription
              </h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={switchSpeaker}
                  className="btn btn-secondary"
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  Switch to {currentSpeaker === 'Andi Saputra' ? 'Rizky Pratama' : 'Andi Saputra'}
                </button>
              </div>
            </div>

            <div className="transcript-container" style={{ maxHeight: '300px' }}>
              {/* Connection Status */}
              <div style={{ 
                marginBottom: '12px', 
                padding: '8px', 
                borderRadius: '4px',
                backgroundColor: connectionStatus === 'connected' ? '#d1fae5' : 
                                connectionStatus === 'error' ? '#fef2f2' : '#f3f4f6',
                color: connectionStatus === 'connected' ? '#065f46' : 
                       connectionStatus === 'error' ? '#dc2626' : '#6b7280',
                fontSize: '12px',
                fontWeight: '500'
              }}>
                Backend: {connectionStatus === 'connected' ? 'Connected' : 
                         connectionStatus === 'error' ? 'Error' : 'Disconnected'}
                {error && ` - ${error}`}
              </div>

              {/* Server Transcription (Real-time from backend) */}
              {serverTranscript.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    Server Transcription (Real-time)
                  </h3>
                  {serverTranscript.filter(entry => entry && entry.speaker).map((entry, index) => (
                    <div 
                      key={`server-${index}`}
                      className={`transcript-entry speaker-${entry.speaker === 'Andi Saputra' ? '1' : '2'}`}
                      style={{ borderLeftColor: '#10b981' }}
                    >
                      <div className="speaker-name">
                        {entry.speaker}
                        <span className="timestamp">[{formatTime(entry.timestamp)}]</span>
                        <span style={{ 
                          fontSize: '10px', 
                          color: '#6b7280', 
                          marginLeft: '8px',
                          background: '#e5e7eb',
                          padding: '2px 4px',
                          borderRadius: '2px'
                        }}>
                          {Math.round(entry.confidence * 100)}%
                        </span>
                      </div>
                      <div className="transcript-text">{entry.text}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Local Mock Transcription (Fallback) */}
              {transcript.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    Local Transcription (Mock)
                  </h3>
                  {transcript.map((entry) => (
                    <div 
                      key={entry.id}
                      className={`transcript-entry speaker-${entry.speaker === 'Andi Saputra' ? '1' : '2'}`}
                    >
                      <div className="speaker-name">
                        {entry.speaker}
                        <span className="timestamp">[{entry.timeFormatted}]</span>
                      </div>
                      <div className="transcript-text">{entry.text}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* No transcription message */}
              {transcript.length === 0 && serverTranscript.length === 0 && (
                <div style={{ 
                  textAlign: 'center', 
                  color: '#6b7280', 
                  padding: '40px',
                  fontStyle: 'italic'
                }}>
                  {isRecording ? 'Listening for speech...' : 'Start recording to see live transcription'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {isRecording && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '16px',
            marginTop: '32px'
          }}>
            <button
              onClick={handleFinishRecording}
              className="btn btn-success"
              style={{ 
                padding: '12px 24px',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              Finish Recording & Review
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default StartInterrogation
