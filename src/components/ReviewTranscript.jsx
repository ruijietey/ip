import React, { useState, useEffect } from 'react'
import { Square, Pause, Play, ArrowLeft, Edit3, Tag, Save, Eye } from 'lucide-react'

const ReviewTranscript = ({ caseData, recordingData, onNavigate }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration] = useState(251) // 4:11 in seconds
  const [transcript, setTranscript] = useState([])
  const [editingEntry, setEditingEntry] = useState(null)
  const [editText, setEditText] = useState('')
  const [tags, setTags] = useState({})
  const [selectedTag, setSelectedTag] = useState('')

  const availableTags = ['confession', 'inconsistency', 'alibi', 'evidence', 'witness', 'timeline']

  useEffect(() => {
    // Initialize with mock transcript data if not provided
    if (recordingData?.transcript) {
      setTranscript(recordingData.transcript)
    } else {
      setTranscript([
        {
          id: 1,
          speaker: 'Andi Saputra',
          text: "Okay, let's start from the beginning. At what time did you arrive at the building?",
          timestamp: 1,
          timeFormatted: '00:01'
        },
        {
          id: 2,
          speaker: 'Rizky Pratama',
          text: "Around... I think it was 7:15 PM. I parked out front, checked my phone, then walked in maybe five minutes later.",
          timestamp: 8,
          timeFormatted: '00:08'
        },
        {
          id: 3,
          speaker: 'Andi Saputra',
          text: "Did you see anyone else when you went in?",
          timestamp: 24,
          timeFormatted: '00:24'
        },
        {
          id: 4,
          speaker: 'Rizky Pratama',
          text: "There was a guy by the elevator, but I didn't get a good look. He was wearing a hoodie, kind of hunched over. Didn't say anything.",
          timestamp: 42,
          timeFormatted: '00:42'
        },
        {
          id: 5,
          speaker: 'Andi Saputra',
          text: "Right. And once you got to the third floor, what did you do?",
          timestamp: 61,
          timeFormatted: '01:01'
        },
        {
          id: 6,
          speaker: 'Rizky Pratama',
          text: "I went straight to the meeting room. The lights were already on. I thought maybe someone was already there, but the room was empty.",
          timestamp: 70,
          timeFormatted: '01:10'
        }
      ])
    }
  }, [recordingData])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
    // Mock audio playback simulation
    if (!isPlaying) {
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsPlaying(false)
            clearInterval(interval)
            return 0
          }
          return prev + 1
        })
      }, 1000)
    }
  }

  const handleStop = () => {
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const handleSeek = (newTime) => {
    setCurrentTime(newTime)
  }

  const startEditing = (entry) => {
    setEditingEntry(entry.id)
    setEditText(entry.text)
  }

  const saveEdit = () => {
    setTranscript(prev => prev.map(entry => 
      entry.id === editingEntry 
        ? { ...entry, text: editText }
        : entry
    ))
    setEditingEntry(null)
    setEditText('')
  }

  const cancelEdit = () => {
    setEditingEntry(null)
    setEditText('')
  }

  const addTag = (entryId, tag) => {
    if (tag) {
      setTags(prev => ({
        ...prev,
        [entryId]: [...(prev[entryId] || []), tag]
      }))
      setSelectedTag('')
    }
  }

  const removeTag = (entryId, tagToRemove) => {
    setTags(prev => ({
      ...prev,
      [entryId]: (prev[entryId] || []).filter(tag => tag !== tagToRemove)
    }))
  }

  const handleCaseAnalysis = () => {
    onNavigate('case-analysis', caseData)
  }

  const getCurrentTranscriptEntry = () => {
    return transcript.find(entry => entry.timestamp <= currentTime) || transcript[transcript.length - 1]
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
              Transcript & Review Screen
            </h1>
          </div>
          <div style={{ 
            fontSize: '14px', 
            color: '#6b7280',
            fontWeight: '500'
          }}>
            {caseData?.title || 'Case 39298'} #{recordingData?.id || 'Recording 1202002'}
          </div>
        </div>

        {/* Audio Playback Interface */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>
              Audio Playback
            </h2>
            <button
              onClick={handleCaseAnalysis}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Eye size={16} />
              View Case Analysis
            </button>
          </div>

          {/* Playback Controls */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '16px',
            marginBottom: '16px'
          }}>
            <button
              onClick={handleStop}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Square size={16} />
              Stop
            </button>
            
            <button
              onClick={handlePlayPause}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>

            <div style={{ 
              fontSize: '18px', 
              fontWeight: 'bold', 
              color: '#374151',
              fontFamily: 'monospace'
            }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>

          {/* Visual Timeline */}
          <div style={{ 
            height: '60px',
            background: 'linear-gradient(90deg, #e5e7eb 0%, #d1d5db 100%)',
            borderRadius: '8px',
            position: 'relative',
            marginBottom: '16px',
            cursor: 'pointer'
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const clickX = e.clientX - rect.left
            const newTime = Math.floor((clickX / rect.width) * duration)
            handleSeek(newTime)
          }}
          >
            {/* Speaker timeline bars */}
            {transcript.map((entry, index) => {
              const startPercent = (entry.timestamp / duration) * 100
              const nextEntry = transcript[index + 1]
              const endPercent = nextEntry ? (nextEntry.timestamp / duration) * 100 : 100
              const width = endPercent - startPercent
              
              return (
                <div
                  key={entry.id}
                  style={{
                    position: 'absolute',
                    left: `${startPercent}%`,
                    width: `${width}%`,
                    height: '30px',
                    top: entry.speaker === 'Andi Saputra' ? '5px' : '25px',
                    backgroundColor: entry.speaker === 'Andi Saputra' ? '#3b82f6' : '#8b5cf6',
                    borderRadius: '4px',
                    opacity: 0.8
                  }}
                />
              )
            })}
            
            {/* Current time indicator */}
            <div
              style={{
                position: 'absolute',
                left: `${(currentTime / duration) * 100}%`,
                top: '0',
                width: '2px',
                height: '100%',
                backgroundColor: '#10b981',
                zIndex: 10
              }}
            />
            
            {/* Speaker labels */}
            <div style={{
              position: 'absolute',
              top: '5px',
              left: '8px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#1d4ed8'
            }}>
              Andi Saputra
            </div>
            <div style={{
              position: 'absolute',
              top: '25px',
              left: '8px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#7c3aed'
            }}>
              Rizky Pratama
            </div>
          </div>
        </div>

        {/* Transcript Display */}
        <div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>
              Transcript Review
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="input"
                style={{ fontSize: '12px', padding: '4px 8px' }}
              >
                <option value="">Add Tag...</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="transcript-container" style={{ maxHeight: '500px' }}>
            {transcript.map((entry) => (
              <div 
                key={entry.id}
                className={`transcript-entry speaker-${entry.speaker === 'Andi Saputra' ? '1' : '2'}`}
                style={{
                  borderLeftColor: currentTime >= entry.timestamp ? '#10b981' : 
                    entry.speaker === 'Andi Saputra' ? '#3b82f6' : '#8b5cf6',
                  borderLeftWidth: currentTime >= entry.timestamp ? '6px' : '4px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div className="speaker-name">
                    {entry.speaker}
                    <span className="timestamp">[{entry.timeFormatted}]</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => startEditing(entry)}
                      className="btn btn-secondary"
                      style={{ fontSize: '12px', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Edit3 size={12} />
                      Edit
                    </button>
                    <button
                      onClick={() => addTag(entry.id, selectedTag)}
                      disabled={!selectedTag}
                      className="btn btn-secondary"
                      style={{ fontSize: '12px', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Tag size={12} />
                      Tag
                    </button>
                  </div>
                </div>

                {editingEntry === entry.id ? (
                  <div style={{ marginBottom: '8px' }}>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="input"
                      style={{ width: '100%', minHeight: '60px', resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <button onClick={saveEdit} className="btn btn-success" style={{ fontSize: '12px', padding: '4px 8px' }}>
                        <Save size={12} />
                        Save
                      </button>
                      <button onClick={cancelEdit} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="transcript-text">{entry.text}</div>
                )}

                {/* Tags */}
                {tags[entry.id] && tags[entry.id].length > 0 && (
                  <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                    {tags[entry.id].map((tag, index) => (
                      <span
                        key={index}
                        style={{
                          background: '#dbeafe',
                          color: '#1e40af',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: '500',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {tag}
                        <button
                          onClick={() => removeTag(entry.id, tag)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#1e40af',
                            fontSize: '10px'
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '16px',
          marginTop: '32px'
        }}>
          <button
            onClick={handleCaseAnalysis}
            className="btn btn-primary"
            style={{ 
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Proceed to Case Analysis
          </button>
        </div>
      </div>
    </div>
  )
}

export default ReviewTranscript
