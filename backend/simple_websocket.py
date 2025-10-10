from fastapi import WebSocket, WebSocketDisconnect
import json
import asyncio
from datetime import datetime

class SimpleWebSocketManager:
    def __init__(self):
        self.active_connections = {}
        self.recording_sessions = {}

    async def connect(self, websocket: WebSocket, case_id: str, recording_id: str):
        connection_id = f"{case_id}_{recording_id}"
        await websocket.accept()
        self.active_connections[connection_id] = websocket
        self.recording_sessions[connection_id] = {
            "start_time": datetime.utcnow(),
            "case_id": case_id,
            "recording_id": recording_id
        }
        
        # Send connection confirmation
        await websocket.send_text(json.dumps({
            "type": "connection_established",
            "message": "Connected to audio streaming service",
            "case_id": case_id,
            "recording_id": recording_id
        }))
        
        print(f"✅ WebSocket connected: {connection_id}")

    def disconnect(self, connection_id: str):
        if connection_id in self.active_connections:
            del self.active_connections[connection_id]
        if connection_id in self.recording_sessions:
            del self.recording_sessions[connection_id]
        print(f"🧹 Disconnected: {connection_id}")

    async def send_message(self, connection_id: str, message: dict):
        if connection_id in self.active_connections:
            try:
                await self.active_connections[connection_id].send_text(json.dumps(message))
            except:
                self.disconnect(connection_id)

    async def handle_audio_chunk(self, connection_id: str, audio_data: bytes, timestamp: float):
        print(f"🎵 Backend: handle_audio_chunk called with {len(audio_data)} bytes from {connection_id} at {timestamp:.2f}s")
        print(f"🎵 Backend: Audio data preview: {audio_data[:20].hex()}...")
        
        # Simulate transcription processing
        if len(audio_data) > 1000:  # Only process substantial chunks
            print(f"🎵 Backend: Processing substantial audio chunk ({len(audio_data)} bytes)")
            # Mock transcription result
            transcription_result = {
                "type": "transcription_update",
                "text": f"Mock transcription at {timestamp:.1f}s",
                "confidence": 0.85,
                "timestamp": timestamp
            }
            print(f"🎵 Backend: Sending transcription update to frontend...")
            await self.send_message(connection_id, transcription_result)
        else:
            print(f"🎵 Backend: Skipping small audio chunk ({len(audio_data)} bytes)")

    async def finalize_recording(self, connection_id: str):
        print(f"🛑 Finalizing recording for {connection_id}")
        await self.send_message(connection_id, {
            "type": "recording_finalized",
            "message": "Recording completed successfully"
        })

# Global instance
websocket_manager = SimpleWebSocketManager()

async def simple_websocket_endpoint(websocket: WebSocket, case_id: str, recording_id: str):
    connection_id = f"{case_id}_{recording_id}"
    
    try:
        await websocket_manager.connect(websocket, case_id, recording_id)
        
        # Simple message handling loop
        while True:
            try:
                # Use a short timeout to prevent hanging
                data = await asyncio.wait_for(websocket.receive(), timeout=1.0)
                
                if data["type"] == "websocket.receive":
                    if "bytes" in data:
                        # Handle audio chunk
                        audio_data = data["bytes"]
                        print(f"🎵 Backend: Received binary data: {len(audio_data)} bytes")
                        print(f"🎵 Backend: Connection ID: {connection_id}")
                        print(f"🎵 Backend: Recording session exists: {connection_id in websocket_manager.recording_sessions}")
                        
                        if connection_id in websocket_manager.recording_sessions:
                            timestamp = (datetime.utcnow() - websocket_manager.recording_sessions[connection_id]["start_time"]).total_seconds()
                            print(f"🎵 Backend: Processing audio chunk at timestamp: {timestamp:.2f}s")
                            await websocket_manager.handle_audio_chunk(connection_id, audio_data, timestamp)
                        else:
                            print(f"🎵 Backend: ERROR - No recording session found for {connection_id}")
                    
                    elif "text" in data:
                        # Handle text messages
                        try:
                            message = json.loads(data["text"])
                            
                            if message.get("type") == "stop_recording":
                                await websocket_manager.finalize_recording(connection_id)
                                break
                                
                        except json.JSONDecodeError:
                            print(f"❌ Invalid JSON received from {connection_id}")
                            continue
                            
            except asyncio.TimeoutError:
                # Send ping to keep connection alive
                try:
                    await websocket_manager.send_message(connection_id, {
                        "type": "ping",
                        "timestamp": datetime.utcnow().isoformat()
                    })
                except:
                    break
                    
            except WebSocketDisconnect:
                print(f"🔌 WebSocket disconnected: {connection_id}")
                break
            except Exception as e:
                print(f"❌ Error in {connection_id}: {e}")
                break
                
    except WebSocketDisconnect:
        print(f"🔌 WebSocket disconnected normally: {connection_id}")
    except Exception as e:
        print(f"❌ WebSocket error for {connection_id}: {e}")
    finally:
        websocket_manager.disconnect(connection_id)
