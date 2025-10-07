# CaseSpeak - Police Interrogation System Portal

A comprehensive web application designed to streamline police interrogation processes with AI-powered analysis and real-time transcription capabilities.

## Features

### 🏠 Home Screen
- **Case Management List**: Central hub for managing all interrogation cases
- **Search & Filter**: Quick case lookup by keywords, creator, or status
- **Expandable Records**: View individual recordings within each case
- **Status Tracking**: Monitor case progress (Pending, Case Closed)
- **Quick Actions**: Start new cases, add recordings, or analyze existing cases

### 🎙️ Start Interrogation Screen
- **Real-time Audio Recording**: Professional audio capture interface
- **Live Waveform Visualization**: Dynamic audio level monitoring
- **Live Transcription**: Optional real-time speech-to-text conversion
- **Recording Controls**: Start, stop, pause, and resume functionality
- **Speaker Management**: Switch between different speakers during recording
- **Timer Display**: Track recording duration in real-time

### 📝 Review Transcript Screen
- **Synchronized Playback**: Audio and transcript perfectly aligned
- **Visual Timeline**: Interactive timeline showing speaker segments
- **Transcript Editing**: Manual corrections and accuracy improvements
- **Tagging System**: Label key segments (confession, inconsistency, alibi, etc.)
- **Speaker Identification**: Clear visual distinction between speakers
- **Timestamp Navigation**: Click to jump to specific moments

### 🤖 Case Analysis Screen
- **AI-Powered Insights**: Automated analysis of interrogation patterns
- **Similar Case Matching**: Ranked list of historically similar cases
- **Red Flag Detection**: Automatic identification of suspicious patterns
- **Inconsistency Analysis**: Highlighted contradictions and timeline issues
- **Behavioral Pattern Recognition**: AI analysis of speech patterns and emotions
- **Legal Outcome Tracking**: Historical case results and precedents

## Technology Stack

- **Frontend**: React 18 with modern hooks
- **Styling**: Custom CSS with modern design principles
- **Icons**: Lucide React icon library
- **Build Tool**: Vite for fast development and building
- **Audio**: Web Audio API for recording and playback

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ip-case
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to view the application

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage Guide

### Starting a New Interrogation
1. From the Home Screen, click the "New Case" button
2. The system will navigate to the Start Interrogation screen
3. Click "Start Recording" to begin audio capture
4. Use the speaker switch button to alternate between speakers
5. Enable "Live Transcription" for real-time text conversion
6. Click "Stop Recording" when finished

### Reviewing Transcripts
1. From the Home Screen, expand a case and click "Review" on a recording
2. Use the playback controls to navigate through the audio
3. Click on the timeline to jump to specific moments
4. Edit transcript text by clicking the "Edit" button
5. Add tags to important segments using the tagging system
6. Click "Proceed to Case Analysis" when review is complete

### Analyzing Cases
1. From the Review Transcript screen, click "Proceed to Case Analysis"
2. Review the AI-generated insights in the right sidebar
3. Examine similar cases and their outcomes
4. Pay attention to red flags and inconsistencies highlighted by the AI
5. Use the insights to inform your investigation strategy

## Key Features Explained

### Audio Recording
- **Microphone Access**: The application requests microphone permission for recording
- **Waveform Visualization**: Real-time audio level display for monitoring
- **Format Support**: Records in standard web audio formats
- **Quality Control**: Professional-grade audio capture settings

### AI Analysis
- **Pattern Recognition**: Identifies behavioral patterns and inconsistencies
- **Case Matching**: Compares current case with historical database
- **Risk Assessment**: Flags potential issues and red flags
- **Confidence Scoring**: Provides confidence levels for AI insights

### Data Management
- **Case Organization**: Hierarchical case and recording structure
- **Search Functionality**: Quick lookup across all cases and recordings
- **Status Tracking**: Monitor case progress and completion
- **Export Capabilities**: Prepare data for external systems

## Security Considerations

- **Data Privacy**: All audio and transcript data remains in the browser
- **No Cloud Storage**: No data is transmitted to external servers
- **Local Processing**: AI analysis runs locally for privacy
- **Secure Recording**: Audio data is encrypted during capture

## Browser Compatibility

- **Chrome**: 90+ (recommended)
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For technical support or feature requests, please contact the development team or create an issue in the repository.

---

**Note**: This application is designed for law enforcement use and includes features for handling sensitive interrogation data. Ensure compliance with local regulations and data protection laws when deploying in production environments.
