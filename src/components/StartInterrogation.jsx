import React, { useState, useEffect, useRef } from 'react'
import { Square, Pause, Play, Mic, MicOff, ArrowLeft } from 'lucide-react'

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

  // Real audio analysis for waveform visualization
  const [waveformData, setWaveformData] = useState([])
  const [audioContext, setAudioContext] = useState(null)
  const [analyser, setAnalyser] = useState(null)
  const [dataArray, setDataArray] = useState(null)
  const [animationFrame, setAnimationFrame] = useState(null)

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

  // Real-time audio analysis for waveform visualization
  useEffect(() => {
    console.log('Waveform effect triggered:', { isRecording, isPaused, hasAnalyser: !!analyser, hasDataArray: !!dataArray })
    
    if (isRecording && !isPaused) {
      if (analyser && dataArray) {
        console.log('Starting real audio analysis...')
        // Real audio analysis
        const updateWaveform = () => {
          if (analyser && dataArray) {
            analyser.getByteFrequencyData(dataArray)
            
            // Convert frequency data to waveform bars
            const barCount = 50 // Number of bars to display
            const step = Math.floor(dataArray.length / barCount)
            const newWaveformData = []
            
            for (let i = 0; i < barCount; i++) {
              const index = i * step
              const value = dataArray[index] || 0
              // Scale the value to a reasonable range (0-100)
              const scaledValue = Math.min(100, (value / 255) * 100)
              newWaveformData.push(scaledValue)
            }
            
            setWaveformData(newWaveformData)
            setAnimationFrame(requestAnimationFrame(updateWaveform))
          }
        }
        
        updateWaveform()
      } else {
        console.log('Starting mock waveform (no analyser)...')
        // Fallback: generate mock waveform data when Web Audio API is not available
        const updateMockWaveform = () => {
          const newWaveformData = Array.from({ length: 50 }, () => Math.random() * 100)
          setWaveformData(newWaveformData)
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
  }, [isRecording, isPaused, analyser, dataArray])

  const startRecording = async () => {
    try {
      console.log('Starting recording...')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log('Microphone access granted')
      
      // Set up MediaRecorder first
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        console.log('Audio data received:', event.data.size, 'bytes')
        audioChunksRef.current.push(event.data)
      }

      mediaRecorderRef.current.onstart = () => {
        console.log('MediaRecorder started')
      }

      mediaRecorderRef.current.onstop = () => {
        console.log('MediaRecorder stopped')
      }

      // Start recording
      mediaRecorderRef.current.start()
      console.log('Setting recording state...')
      setIsRecording(true)
      setIsPaused(false)
      setRecordingTime(0)
      setWaveformData([])
      console.log('Recording state set, isRecording should be true')
      
      // Set up Web Audio API for visualization (after MediaRecorder is working)
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const analyserNode = audioCtx.createAnalyser()
        const source = audioCtx.createMediaStreamSource(stream)
        
        // Configure analyser
        analyserNode.fftSize = 256
        analyserNode.smoothingTimeConstant = 0.8
        analyserNode.minDecibels = -90
        analyserNode.maxDecibels = -10
        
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

          {/* Waveform Visualization */}
          <div 
            ref={waveformRef}
            className="waveform"
            style={{ 
              height: '80px',
              display: 'flex',
              alignItems: 'end',
              gap: '2px',
              padding: '8px',
              background: 'linear-gradient(90deg, #f8fafc 0%, #f1f5f9 100%)',
              borderRadius: '8px',
              border: '1px solid #e2e8f0'
            }}
          >
            {waveformData.length > 0 ? (
              waveformData.map((height, index) => (
                <div
                  key={index}
                  className="waveform-bar"
                  style={{
                    width: '4px',
                    height: `${Math.max(4, height)}%`,
                    minHeight: '4px',
                    background: isRecording 
                      ? `linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)` 
                      : '#e5e7eb',
                    borderRadius: '2px',
                    transition: 'height 0.1s ease-out'
                  }}
                />
              ))
            ) : (
              // Show placeholder bars when not recording
              Array.from({ length: 50 }, (_, index) => (
                <div
                  key={index}
                  className="waveform-bar"
                  style={{
                    width: '4px',
                    height: '4px',
                    background: '#e5e7eb',
                    borderRadius: '2px'
                  }}
                />
              ))
            )}
            {isRecording && waveformData.length === 0 && (
              <div
                className="waveform-bar"
                style={{
                  width: '4px',
                  height: '60%',
                  backgroundColor: '#ef4444',
                  animation: 'pulse 0.5s ease-in-out infinite',
                  borderRadius: '2px'
                }}
              />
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
              Timer: {isRecording ? 'Running' : 'Stopped'} | Paused: {isPaused ? 'Yes' : 'No'}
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
              {transcript.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  color: '#6b7280', 
                  padding: '40px',
                  fontStyle: 'italic'
                }}>
                  {isRecording ? 'Listening for speech...' : 'Start recording to see live transcription'}
                </div>
              ) : (
                transcript.map((entry) => (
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
                ))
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
