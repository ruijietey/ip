import asyncio
import json
import os
import aiofiles
from datetime import datetime
from typing import Dict, Any
from fastapi import WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from database import SessionLocal
from models import Case, Recording, Transcript
from transcription import transcription_service

class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.recording_sessions: Dict[str, Dict[str, Any]] = {}
    
    async def connect(self, websocket: WebSocket, case_id: str, recording_id: str):
        await websocket.accept()
        connection_id = f"{case_id}_{recording_id}"
        self.active_connections[connection_id] = websocket
        
        # Initialize recording session
        self.recording_sessions[connection_id] = {
            "case_id": case_id,
            "recording_id": recording_id,
            "start_time": datetime.utcnow(),
            "audio_chunks": [],
            "transcript_entries": []
        }
        
        # Create uploads directory for this case
        upload_dir = f"uploads/{case_id}"
        os.makedirs(upload_dir, exist_ok=True)
        
        print(f"WebSocket connected: {connection_id}")
        
        # Send connection confirmation
        await self.send_message(connection_id, {
            "type": "connection_established",
            "message": "Connected to audio streaming service",
            "case_id": case_id,
            "recording_id": recording_id
        })
    
    def disconnect(self, connection_id: str):
        if connection_id in self.active_connections:
            del self.active_connections[connection_id]
        if connection_id in self.recording_sessions:
            del self.recording_sessions[connection_id]
        print(f"WebSocket disconnected: {connection_id}")
    
    async def send_message(self, connection_id: str, message: Dict[str, Any]):
        if connection_id in self.active_connections:
            try:
                await self.active_connections[connection_id].send_text(json.dumps(message))
            except Exception as e:
                print(f"Error sending message to {connection_id}: {e}")
    
    async def handle_audio_chunk(self, connection_id: str, audio_data: bytes, timestamp: float):
        """Handle incoming audio chunk and process it"""
        if connection_id not in self.recording_sessions:
            return
        
        session_data = self.recording_sessions[connection_id]
        session_data["audio_chunks"].append(audio_data)
        
        # Process audio chunk for transcription
        try:
            transcription_result = await transcription_service.process_audio_chunk(audio_data, timestamp)
            
            if transcription_result:
                # Add to session transcript
                session_data["transcript_entries"].append(transcription_result)
                
                # Send real-time transcription to client
                await self.send_message(connection_id, {
                    "type": "transcription_update",
                    "data": transcription_result
                })
                
                print(f"Transcription update sent for {connection_id}: {transcription_result['text'][:50]}...")
        
        except Exception as e:
            print(f"Error processing audio chunk for {connection_id}: {e}")
            await self.send_message(connection_id, {
                "type": "error",
                "message": f"Error processing audio: {str(e)}"
            })
    
    async def finalize_recording(self, connection_id: str):
        """Finalize recording and save to database"""
        if connection_id not in self.recording_sessions:
            return
        
        session_data = self.recording_sessions[connection_id]
        case_id = session_data["case_id"]
        recording_id = session_data["recording_id"]
        
        try:
            # Calculate duration
            duration = (datetime.utcnow() - session_data["start_time"]).total_seconds()
            
            # Save audio file
            audio_filename = f"{recording_id}.webm"
            audio_path = f"uploads/{case_id}/{audio_filename}"
            
            async with aiofiles.open(audio_path, 'wb') as f:
                for chunk in session_data["audio_chunks"]:
                    await f.write(chunk)
            
            # Save to database
            db = SessionLocal()
            try:
                # Create or get case
                case = db.query(Case).filter(Case.id == int(case_id)).first()
                if not case:
                    case = Case(
                        id=int(case_id),
                        title=f"Case {case_id}",
                        creator="System",
                        status="pending"
                    )
                    db.add(case)
                    db.commit()
                
                # Create recording
                recording = Recording(
                    case_id=int(case_id),
                    file_path=audio_path,
                    duration=duration,
                    status="completed"
                )
                db.add(recording)
                db.commit()
                db.refresh(recording)
                
                # Save transcript entries
                for entry in session_data["transcript_entries"]:
                    transcript = Transcript(
                        recording_id=recording.id,
                        speaker=entry["speaker"],
                        text=entry["text"],
                        timestamp=entry["timestamp"],
                        confidence=entry["confidence"]
                    )
                    db.add(transcript)
                
                db.commit()
                
                # Send final confirmation
                await self.send_message(connection_id, {
                    "type": "recording_completed",
                    "message": "Recording saved successfully",
                    "recording_id": recording.id,
                    "duration": duration,
                    "file_path": audio_path,
                    "transcript_entries": len(session_data["transcript_entries"])
                })
                
                print(f"Recording finalized for {connection_id}: {recording.id}")
                
            finally:
                db.close()
        
        except Exception as e:
            print(f"Error finalizing recording for {connection_id}: {e}")
            await self.send_message(connection_id, {
                "type": "error",
                "message": f"Error saving recording: {str(e)}"
            })

# Global WebSocket manager instance
websocket_manager = WebSocketManager()

async def websocket_endpoint(websocket: WebSocket, case_id: str, recording_id: str):
    connection_id = f"{case_id}_{recording_id}"
    
    try:
        await websocket_manager.connect(websocket, case_id, recording_id)
        print(f"✅ WebSocket connected: {connection_id}")
        
        # Use a timeout-based approach to prevent hanging
        import asyncio
        
        while True:
            try:
                # Check if connection is still active
                if connection_id not in websocket_manager.active_connections:
                    print(f"❌ Connection {connection_id} no longer active, breaking loop")
                    break
                
                # Use asyncio.wait_for with timeout to prevent hanging
                try:
                    data = await asyncio.wait_for(websocket.receive(), timeout=1.0)
                except asyncio.TimeoutError:
                    # Send ping to keep connection alive
                    try:
                        await websocket_manager.send_message(connection_id, {
                            "type": "ping",
                            "timestamp": datetime.utcnow().isoformat()
                        })
                    except:
                        pass
                    continue
                
                if data["type"] == "websocket.receive":
                    if "bytes" in data:
                        # Handle audio chunk
                        audio_data = data["bytes"]
                        if connection_id in websocket_manager.recording_sessions:
                            timestamp = (datetime.utcnow() - websocket_manager.recording_sessions[connection_id]["start_time"]).total_seconds()
                            print(f"🎵 Received audio chunk: {len(audio_data)} bytes from {connection_id} at {timestamp:.2f}s")
                            await websocket_manager.handle_audio_chunk(connection_id, audio_data, timestamp)
                    
                    elif "text" in data:
                        # Handle text messages
                        try:
                            message = json.loads(data["text"])
                            
                            if message.get("type") == "stop_recording":
                                print(f"🛑 Stop recording requested for {connection_id}")
                                await websocket_manager.finalize_recording(connection_id)
                                break
                            
                            elif message.get("type") == "ping":
                                await websocket_manager.send_message(connection_id, {
                                    "type": "pong",
                                    "timestamp": datetime.utcnow().isoformat()
                                })
                        except json.JSONDecodeError as e:
                            print(f"❌ Invalid JSON received: {e}")
                            continue
                            
            except WebSocketDisconnect:
                print(f"🔌 WebSocket disconnected for {connection_id}")
                break
            except Exception as e:
                print(f"❌ Error processing WebSocket message for {connection_id}: {e}")
                # Break on any error to prevent infinite loops
                break
    
    except WebSocketDisconnect:
        print(f"🔌 WebSocket disconnected normally for {connection_id}")
    except Exception as e:
        print(f"❌ WebSocket error for {connection_id}: {e}")
    finally:
        print(f"🧹 Cleaning up connection {connection_id}")
        websocket_manager.disconnect(connection_id)
