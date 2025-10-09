import asyncio
import random
from datetime import datetime
from typing import List, Dict, Any

class MockTranscriptionService:
    def __init__(self):
        self.mock_phrases = [
            "Okay, let's start from the beginning.",
            "At what time did you arrive at the building?",
            "Around... I think it was 7:15 PM.",
            "I parked out front, checked my phone.",
            "Did you see anyone else when you went in?",
            "There was a guy by the elevator.",
            "I didn't get a good look at him.",
            "He was wearing a hoodie, kind of hunched over.",
            "Right. And once you got to the third floor, what did you do?",
            "I went straight to the meeting room.",
            "The lights were already on.",
            "I thought maybe someone was already there, but the room was empty.",
            "Can you describe what happened next?",
            "I heard footsteps in the hallway.",
            "I turned around and saw someone standing there.",
            "I didn't recognize them at first.",
            "They were wearing a mask.",
            "I was scared and didn't know what to do.",
            "They said something but I couldn't understand.",
            "Then they started walking towards me."
        ]
        
        self.speakers = ["Andi Saputra", "Rizky Pratama", "Sarah Johnson", "Michael Chen"]
        self.current_phrase_index = 0
    
    async def process_audio_chunk(self, audio_data: bytes, timestamp: float) -> Dict[str, Any]:
        """
        Simulate processing an audio chunk and return mock transcription
        """
        # Simulate processing delay
        await asyncio.sleep(random.uniform(0.1, 0.3))
        
        # Randomly decide if this chunk contains speech (30% chance)
        if random.random() < 0.3:
            return await self._generate_mock_transcription(timestamp)
        
        return None
    
    async def _generate_mock_transcription(self, timestamp: float) -> Dict[str, Any]:
        """
        Generate a mock transcription entry
        """
        # Get next phrase or cycle back to start
        phrase = self.mock_phrases[self.current_phrase_index % len(self.mock_phrases)]
        self.current_phrase_index += 1
        
        # Randomly select speaker
        speaker = random.choice(self.speakers)
        
        # Generate confidence score
        confidence = random.uniform(0.7, 0.95)
        
        return {
            "speaker": speaker,
            "text": phrase,
            "timestamp": timestamp,
            "confidence": confidence,
            "created_at": datetime.utcnow().isoformat()
        }
    
    async def process_final_audio(self, audio_data: bytes, duration: float) -> List[Dict[str, Any]]:
        """
        Process the final complete audio and return full transcript
        """
        # Simulate longer processing time for final audio
        await asyncio.sleep(random.uniform(1.0, 2.0))
        
        # Generate a complete mock transcript
        transcript = []
        current_time = 0.0
        
        # Generate 5-10 transcript entries
        num_entries = random.randint(5, 10)
        
        for i in range(num_entries):
            if current_time >= duration:
                break
                
            phrase = self.mock_phrases[i % len(self.mock_phrases)]
            speaker = random.choice(self.speakers)
            confidence = random.uniform(0.7, 0.95)
            
            # Space entries 5-15 seconds apart
            time_gap = random.uniform(5.0, 15.0)
            current_time += time_gap
            
            transcript.append({
                "speaker": speaker,
                "text": phrase,
                "timestamp": current_time,
                "confidence": confidence,
                "created_at": datetime.utcnow().isoformat()
            })
        
        return transcript

# Global instance
transcription_service = MockTranscriptionService()
