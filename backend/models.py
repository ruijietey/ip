from sqlalchemy import Column, Integer, String, DateTime, Text, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Case(Base):
    __tablename__ = "cases"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")  # pending, closed
    creator = Column(String)
    
    # Relationships
    recordings = relationship("Recording", back_populates="case")

class Recording(Base):
    __tablename__ = "recordings"
    
    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"))
    file_path = Column(String)
    audio_file_path = Column(String)  # Path to the actual audio file
    duration = Column(Float)  # in seconds
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")  # pending, completed
    
    # Relationships
    case = relationship("Case", back_populates="recordings")
    transcripts = relationship("Transcript", back_populates="recording")

class Transcript(Base):
    __tablename__ = "transcripts"
    
    id = Column(Integer, primary_key=True, index=True)
    recording_id = Column(Integer, ForeignKey("recordings.id"))
    speaker = Column(String)
    text = Column(Text)
    timestamp = Column(Float)  # in seconds from start of recording
    confidence = Column(Float, default=0.0)  # 0.0 to 1.0
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    recording = relationship("Recording", back_populates="transcripts")
