from fastapi import FastAPI, WebSocket, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from database import get_db, create_tables
from models import Case, Recording, Transcript
from simple_websocket import simple_websocket_endpoint
import uvicorn

# Create FastAPI app
app = FastAPI(title="Police Interrogation System API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables on startup
@app.on_event("startup")
async def startup_event():
    create_tables()
    print("Database tables created")

# Health check endpoint
@app.get("/")
async def root():
    return {"message": "Police Interrogation System API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "police-interrogation-api"}

# WebSocket endpoint for audio streaming
@app.websocket("/ws/audio-stream/{case_id}/{recording_id}")
async def websocket_audio_stream(websocket: WebSocket, case_id: str, recording_id: str):
    await simple_websocket_endpoint(websocket, case_id, recording_id)

# REST API endpoints
@app.get("/api/cases")
async def get_cases(db: Session = Depends(get_db)):
    """Get all cases"""
    cases = db.query(Case).all()
    return cases

@app.get("/api/cases/{case_id}")
async def get_case(case_id: int, db: Session = Depends(get_db)):
    """Get specific case with recordings"""
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # Include recordings and transcripts
    case_data = {
        "id": case.id,
        "title": case.title,
        "created_at": case.created_at,
        "status": case.status,
        "creator": case.creator,
        "recordings": []
    }
    
    for recording in case.recordings:
        recording_data = {
            "id": recording.id,
            "file_path": recording.file_path,
            "duration": recording.duration,
            "created_at": recording.created_at,
            "status": recording.status,
            "transcripts": []
        }
        
        for transcript in recording.transcripts:
            recording_data["transcripts"].append({
                "id": transcript.id,
                "speaker": transcript.speaker,
                "text": transcript.text,
                "timestamp": transcript.timestamp,
                "confidence": transcript.confidence,
                "created_at": transcript.created_at
            })
        
        case_data["recordings"].append(recording_data)
    
    return case_data

@app.get("/api/recordings/{recording_id}")
async def get_recording(recording_id: int, db: Session = Depends(get_db)):
    """Get specific recording with transcript"""
    recording = db.query(Recording).filter(Recording.id == recording_id).first()
    if not recording:
        raise HTTPException(status_code=404, detail="Recording not found")
    
    recording_data = {
        "id": recording.id,
        "case_id": recording.case_id,
        "file_path": recording.file_path,
        "duration": recording.duration,
        "created_at": recording.created_at,
        "status": recording.status,
        "transcripts": []
    }
    
    for transcript in recording.transcripts:
        recording_data["transcripts"].append({
            "id": transcript.id,
            "speaker": transcript.speaker,
            "text": transcript.text,
            "timestamp": transcript.timestamp,
            "confidence": transcript.confidence,
            "created_at": transcript.created_at
        })
    
    return recording_data

@app.post("/api/cases")
async def create_case(case_data: dict, db: Session = Depends(get_db)):
    """Create a new case"""
    case = Case(
        title=case_data.get("title", f"Case {case_data.get('id', 'Unknown')}"),
        creator=case_data.get("creator", "System"),
        status=case_data.get("status", "pending")
    )
    db.add(case)
    db.commit()
    db.refresh(case)
    return case

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
