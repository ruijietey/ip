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

  // Mock waveform data for visualization
  const [waveformData, setWaveformData] = useState([])

  useEffect(() => {
    if (isRecording && !isPaused) {
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
        // Generate mock waveform data
        setWaveformData(prev => [...prev, Math.random() * 100])
      }, 100)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRecording, isPaused])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setIsPaused(false)
      setRecordingTime(0)
      setWaveformData([])
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsPaused(false)
      
      // Stop all audio tracks
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      }
    }
  }

  const togglePause = () => {
    if (isPaused) {
      // Resume recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.resume()
      }
      setIsPaused(false)
    } else {
      // Pause recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.pause()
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
              padding: '8px'
            }}
          >
            {waveformData.map((height, index) => (
              <div
                key={index}
                className="waveform-bar"
                style={{
                  width: '4px',
                  height: `${height}%`,
                  minHeight: '4px'
                }}
              />
            ))}
            {isRecording && (
              <div
                className="waveform-bar"
                style={{
                  width: '4px',
                  height: '60%',
                  backgroundColor: '#ef4444',
                  animation: 'pulse 0.5s ease-in-out infinite'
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
