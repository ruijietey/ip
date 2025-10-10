# Police Interrogation System - Backend

FastAPI backend server with WebSocket support for real-time audio streaming and transcription.

## Features

- **Real-time Audio Streaming**: WebSocket endpoint for live audio data
- **Mock Transcription Service**: Simulates real-time speech-to-text processing
- **SQLite Database**: Stores cases, recordings, and transcripts
- **REST API**: HTTP endpoints for data retrieval
- **File Storage**: Audio files saved to local filesystem

## Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the Server
```bash
python start_server.py
```

### 3. Access the API
- **API Base URL**: http://localhost:8000
- **WebSocket**: ws://localhost:8000/ws/audio-stream/{case_id}/{recording_id}
- **API Docs**: http://localhost:8000/docs

## API Endpoints

### WebSocket
- `ws://localhost:8000/ws/audio-stream/{case_id}/{recording_id}`
  - Streams audio chunks in real-time
  - Returns live transcription updates
  - Handles recording finalization

### REST API
- `GET /` - Health check
- `GET /health` - Service status
- `GET /api/cases` - List all cases
- `GET /api/cases/{case_id}` - Get case with recordings
- `GET /api/recordings/{recording_id}` - Get recording with transcript
- `POST /api/cases` - Create new case

## WebSocket Message Format

### Client → Server
```json
{
  "type": "stop_recording",
  "recording_id": "rec_1234567890",
  "case_id": "39298"
}
```

### Server → Client
```json
{
  "type": "transcription_update",
  "data": {
    "speaker": "Andi Saputra",
    "text": "Okay, let's start from the beginning.",
    "timestamp": 5.2,
    "confidence": 0.87,
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

## Database Schema

### Cases
- `id` (Integer, Primary Key)
- `title` (String)
- `created_at` (DateTime)
- `status` (String: pending, closed)
- `creator` (String)

### Recordings
- `id` (Integer, Primary Key)
- `case_id` (Integer, Foreign Key)
- `file_path` (String)
- `duration` (Float, seconds)
- `created_at` (DateTime)
- `status` (String: pending, completed)

### Transcripts
- `id` (Integer, Primary Key)
- `recording_id` (Integer, Foreign Key)
- `speaker` (String)
- `text` (Text)
- `timestamp` (Float, seconds)
- `confidence` (Float, 0.0-1.0)
- `created_at` (DateTime)

## File Structure

```
backend/
├── main.py              # FastAPI application
├── database.py          # Database connection
├── models.py            # SQLAlchemy models
├── websocket_handler.py # WebSocket logic
├── transcription.py     # Mock transcription service
├── start_server.py      # Startup script
├── requirements.txt     # Python dependencies
├── uploads/             # Audio file storage
└── database.db          # SQLite database (created automatically)
```

## Development

### Running in Development Mode
```bash
python start_server.py
```
The server will auto-reload on code changes.

### Testing WebSocket Connection
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/audio-stream/39298/rec_123');
ws.onopen = () => console.log('Connected');
ws.onmessage = (event) => console.log('Received:', JSON.parse(event.data));
```

## Integration with Frontend

The backend is designed to work with the React frontend:

1. **Audio Streaming**: Frontend sends audio chunks via WebSocket
2. **Real-time Transcription**: Backend processes and returns transcription
3. **Data Persistence**: All data saved to SQLite database
4. **File Storage**: Audio files stored in `uploads/` directory

## Security Notes

- CORS enabled for localhost:3000 (frontend)
- No authentication implemented (development only)
- File uploads not validated (development only)
- Database not encrypted (development only)

For production deployment, implement:
- User authentication and authorization
- Input validation and sanitization
- File type validation
- Database encryption
- HTTPS/WSS encryption
