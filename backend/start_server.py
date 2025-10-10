#!/usr/bin/env python3
"""
Startup script for the Police Interrogation System Backend
"""
import uvicorn
import os
import sys

def main():
    print("🚀 Starting Police Interrogation System Backend...")
    print("📍 Server will be available at: http://localhost:8000")
    print("🔌 WebSocket endpoint: ws://localhost:8000/ws/audio-stream/{case_id}/{recording_id}")
    print("📊 API documentation: http://localhost:8000/docs")
    print("=" * 60)
    
    # Ensure uploads directory exists
    os.makedirs("uploads", exist_ok=True)
    
    # Start the server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Auto-reload on code changes
        log_level="info"
    )

if __name__ == "__main__":
    main()
