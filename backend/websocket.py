import numpy as np
import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from audio import AudioBuffer
from model import QuranASRModel

router = APIRouter()

@router.websocket("/ws/asr")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    audio_buffer = AudioBuffer()
    pipe = QuranASRModel.get_instance()
    
    print("⚡ Client connected to Live ASR WebSocket channel")
    
    is_inferencing = False
    session_transcript = ""

    # Constants for 16kHz audio sampling
    CHUNK_SAMPLES = 112000    # 7 seconds
    OVERLAP_SAMPLES = 32000  # 2 second

    try:
        while True:
            data = await websocket.receive_bytes()
            if not data:
                continue
                
            audio_buffer.append(data)
            audio_data = audio_buffer.get_audio_data()
            
            # Wait for 5 seconds of audio to build up
            if len(audio_data) >= CHUNK_SAMPLES and not is_inferencing:
                
                volume = np.max(np.abs(audio_data))
                if volume < 0.005:
                    audio_buffer.clear()
                    continue
                
                is_inferencing = True
                samples_to_process = len(audio_data) 
                
                def process_audio(audio_array):
                    payload = {"raw": audio_array, "sampling_rate": 16000}
                    
                    # Force Arabic language and Transcription task, while
                    # keeping the decoder reset to prevent hallucination looping.
                    result = pipe(
                        payload, 
                        generate_kwargs={
                            "language": "arabic",
                            "task": "transcribe",
                        }
                    )
                    return result.get("text", "").strip()

                transcription = await asyncio.to_thread(process_audio, audio_data)
                
                if transcription:
                    print(f"🗣️ Chunk: {transcription}")
                    session_transcript += " " + transcription
                    
                    try:
                        await websocket.send_json({"text": session_transcript.strip()})
                    except RuntimeError as e:
                        if "closed" in str(e).lower() or "close" in str(e).lower():
                            break
                        raise e
                
                # --- The Overlap Logic ---
                # We want to drop the audio we just processed, but keep the final 1 second 
                # (OVERLAP_SAMPLES) so the next chunk has context and doesn't chop words.
                # We also keep any brand new audio that arrived while the GPU was busy.
                drop_index = samples_to_process - OVERLAP_SAMPLES
                
                if drop_index > 0:
                    audio_buffer.buffer = audio_buffer.buffer[drop_index:]
                else:
                    audio_buffer.clear()
                
                is_inferencing = False
                
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"❌ Error in processing loop: {str(e)}")
    finally:
        audio_buffer.clear()