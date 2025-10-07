import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import HomeScreen from './components/HomeScreen'
import StartInterrogation from './components/StartInterrogation'
import ReviewTranscript from './components/ReviewTranscript'
import CaseAnalysis from './components/CaseAnalysis'

function App() {
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedCase, setSelectedCase] = useState(null)
  const [selectedRecording, setSelectedRecording] = useState(null)

  const navigateToScreen = (screen, caseData = null, recordingData = null) => {
    setCurrentScreen(screen)
    setSelectedCase(caseData)
    setSelectedRecording(recordingData)
  }

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen onNavigate={navigateToScreen} />
      case 'start-interrogation':
        return <StartInterrogation onNavigate={navigateToScreen} />
      case 'review-transcript':
        return <ReviewTranscript 
          caseData={selectedCase} 
          recordingData={selectedRecording}
          onNavigate={navigateToScreen} 
        />
      case 'case-analysis':
        return <CaseAnalysis 
          caseData={selectedCase} 
          onNavigate={navigateToScreen} 
        />
      default:
        return <HomeScreen onNavigate={navigateToScreen} />
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar onNavigate={navigateToScreen} />
      <main style={{ flex: 1, padding: '24px' }}>
        {renderCurrentScreen()}
      </main>
    </div>
  )
}

export default App
