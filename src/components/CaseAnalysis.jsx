import React, { useState } from 'react'
import { ArrowLeft, AlertTriangle, Lightbulb, ChevronRight, TrendingUp, FileText, Clock, Scale } from 'lucide-react'

const CaseAnalysis = ({ caseData, onNavigate }) => {
  const [selectedSimilarCase, setSelectedSimilarCase] = useState(null)

  // Mock data for similar cases
  const similarCases = [
    {
      id: '283483',
      match: 87,
      year: 2019,
      type: 'Robbery',
      description: 'Convenience store robbery with similar MO, suspect initially denied involvement',
      outcome: 'Convicted - 3 years imprisonment',
      keyFactors: ['CCTV evidence', 'Witness testimony', 'Timeline inconsistencies']
    },
    {
      id: '223433',
      match: 82,
      year: 2017,
      type: 'Burglary',
      description: 'Commercial building break-in, suspect claimed alibi at friend\'s house',
      outcome: 'Acquitted - insufficient evidence',
      keyFactors: ['Alibi verification failed', 'No physical evidence', 'Witness retraction']
    },
    {
      id: '13483',
      match: 79,
      year: 2017,
      type: 'Robbery',
      description: 'Similar location, suspect mentioned specific details not in public knowledge',
      outcome: 'Plea bargain - 18 months',
      keyFactors: ['Confession under pressure', 'Forensic evidence', 'Prior record']
    }
  ]

  // Mock AI insights data
  const aiInsights = {
    redFlags: [
      {
        type: 'Contradictory Timeline',
        description: 'Subject claimed to leave the scene at 8:00 PM, but later referenced an event that occurred at 8:30 PM at the same location.',
        severity: 'high'
      },
      {
        type: 'Unprompted Location Mention',
        description: 'Mention of \'Skybridge Parking Lot\' appeared three times without investigator prompting—AI flagged as a possible anchor or rehearsed alibi.',
        severity: 'high'
      },
      {
        type: 'High Emotional Shift Detected',
        description: 'Tone analysis shows a spike in stress markers when asked about the victim\'s name.',
        severity: 'medium'
      }
    ],
    inconsistencies: [
      {
        type: 'Arrival Time',
        description: 'Initially stated arrival at 7:00 PM, later revised to \'around 7:30 or so.\'',
        severity: 'medium'
      },
      {
        type: 'Number of People Present',
        description: 'First mentioned being alone, but later referenced \'we walked out together\' without identifying others.',
        severity: 'medium'
      },
      {
        type: 'Conflict with CCTV Timestamp',
        description: 'Subject\'s statement does not align with footage showing entry at 7:42 PM.',
        severity: 'high'
      }
    ],
    patterns: [
      {
        type: 'Deflection Pattern',
        description: 'Subject consistently redirects questions about specific times to general statements about routine.',
        confidence: 85
      },
      {
        type: 'Memory Gaps',
        description: 'Systematic gaps in recall during critical time periods, particularly around 7:30-8:00 PM.',
        confidence: 92
      },
      {
        type: 'Emotional Response',
        description: 'Increased defensive language when questioned about specific locations or people.',
        confidence: 78
      }
    ]
  }

  const caseDetails = {
    id: caseData?.id || '30209',
    title: caseData?.title || 'Case 30209',
    overview: 'On 15 March 2019, a robbery occurred at a convenience store in central Jakarta. Two suspects were apprehended, one of whom initially denied involvement. The interrogation revealed inconsistencies in the subject\'s timeline and mention of a nearby street camera that later confirmed presence at the scene.',
    keyFacts: [
      'Incident occurred at 9:40 PM.',
      'Subject claimed to be at a friend\'s home from 9:00-10:30 PM.',
      'Mentioned \'Grand Avenue\' during questioning, which was flagged in CCTV footage.'
    ],
    legalOutcome: {
      charges: 'Armed robbery (Penal Code Article 365)',
      verdict: 'Acquitted due to lack of direct evidence; primary witness retracted statement.',
      reasoning: 'Prosecution unable to prove intent beyond reasonable doubt; defense presented conflicting witness timeline.',
      duration: 'Detained for 18 days prior to release.',
      closedDate: '22 April 2019'
    }
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#ef4444'
      case 'medium': return '#f59e0b'
      case 'low': return '#10b981'
      default: return '#6b7280'
    }
  }

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'high': return '#fef2f2'
      case 'medium': return '#fffbeb'
      case 'low': return '#f0fdf4'
      default: return '#f9fafb'
    }
  }

  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #fef3c7 100%)',
      minHeight: '100vh',
      padding: '24px'
    }}>
      <div style={{ display: 'flex', gap: '24px', height: '100%' }}>
        {/* Main Content */}
        <div style={{ flex: 2 }}>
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
                  Case Analysis for {caseDetails.title}
                </h1>
              </div>
            </div>

            {/* Similar Cases Section */}
            <div style={{ marginBottom: '32px' }}>
              <h2 style={{ 
                fontSize: '20px', 
                fontWeight: '600', 
                color: '#374151',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <TrendingUp size={20} />
                Similar Cases [Top Case Matching]
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {similarCases.map((case_, index) => (
                  <div
                    key={case_.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      backgroundColor: selectedSimilarCase === case_.id ? '#f0f9ff' : 'white'
                    }}
                    onClick={() => setSelectedSimilarCase(selectedSimilarCase === case_.id ? null : case_.id)}
                    onMouseEnter={(e) => {
                      if (selectedSimilarCase !== case_.id) {
                        e.target.style.backgroundColor = '#f9fafb'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedSimilarCase !== case_.id) {
                        e.target.style.backgroundColor = 'white'
                      }
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          background: '#3b82f6',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '14px',
                          fontWeight: '600'
                        }}>
                          {case_.match}%
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', color: '#374151' }}>
                            {case_.year} {case_.type} case {case_.id}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            {case_.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight 
                        size={20} 
                        style={{ 
                          color: '#6b7280',
                          transform: selectedSimilarCase === case_.id ? 'rotate(90deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease'
                        }} 
                      />
                    </div>
                    
                    {selectedSimilarCase === case_.id && (
                      <div style={{ 
                        marginTop: '16px', 
                        padding: '16px', 
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0'
                      }}>
                        <div style={{ marginBottom: '12px' }}>
                          <strong>Outcome:</strong> {case_.outcome}
                        </div>
                        <div>
                          <strong>Key Factors:</strong>
                          <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                            {case_.keyFactors.map((factor, idx) => (
                              <li key={idx} style={{ marginBottom: '4px', fontSize: '14px' }}>
                                {factor}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Case Details Section */}
            <div style={{ marginBottom: '32px' }}>
              <h2 style={{ 
                fontSize: '20px', 
                fontWeight: '600', 
                color: '#374151',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <FileText size={20} />
                Details
              </h2>
              
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Overview
                </h3>
                <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                  {caseDetails.overview}
                </p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Key Facts
                </h3>
                <ul style={{ color: '#6b7280', lineHeight: '1.6', paddingLeft: '20px' }}>
                  {caseDetails.keyFacts.map((fact, index) => (
                    <li key={index} style={{ marginBottom: '4px' }}>{fact}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ 
                  fontSize: '16px', 
                  fontWeight: '600', 
                  color: '#374151', 
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Scale size={16} />
                  Legal Outcome
                </h3>
                <div style={{ 
                  backgroundColor: '#f8fafc',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Charges Filed:</strong> {caseDetails.legalOutcome.charges}
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Verdict:</strong> {caseDetails.legalOutcome.verdict}
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Reasoning:</strong> {caseDetails.legalOutcome.reasoning}
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Duration:</strong> {caseDetails.legalOutcome.duration}
                  </div>
                  <div>
                    <strong>Case Closed:</strong> {caseDetails.legalOutcome.closedDate}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Sidebar */}
        <div style={{ flex: 1 }}>
          <div className="card" style={{ height: 'fit-content' }}>
            <h2 style={{ 
              fontSize: '20px', 
              fontWeight: '600', 
              color: '#374151',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Lightbulb size={20} />
              AI Insights
            </h2>

            {/* Red Flag Alerts */}
            <div className="insight-section">
              <div className="insight-title" style={{ color: '#ef4444' }}>
                <AlertTriangle size={16} />
                Red Flag Alerts
              </div>
              <ul className="insight-list">
                {aiInsights.redFlags.map((flag, index) => (
                  <li key={index} className="insight-item red-flag">
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                      {flag.type}
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {flag.description}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Inconsistencies */}
            <div className="insight-section">
              <div className="insight-title" style={{ color: '#f59e0b' }}>
                <AlertTriangle size={16} />
                Inconsistencies
              </div>
              <ul className="insight-list">
                {aiInsights.inconsistencies.map((inconsistency, index) => (
                  <li key={index} className="insight-item inconsistency">
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                      {inconsistency.type}
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {inconsistency.description}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Patterns */}
            <div className="insight-section">
              <div className="insight-title" style={{ color: '#3b82f6' }}>
                <TrendingUp size={16} />
                Behavioral Patterns
              </div>
              <ul className="insight-list">
                {aiInsights.patterns.map((pattern, index) => (
                  <li key={index} className="insight-item pattern">
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '4px'
                    }}>
                      <div style={{ fontWeight: '600' }}>
                        {pattern.type}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#6b7280',
                        background: '#e5e7eb',
                        padding: '2px 6px',
                        borderRadius: '4px'
                      }}>
                        {pattern.confidence}% confidence
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {pattern.description}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CaseAnalysis
