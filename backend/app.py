from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from websocket import router as websocket_router
from model import QuranASRModel

app = FastAPI(title="Quran Live ASR Engine")

# Permit local UI development communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # Warm up model into VRAM/RAM immediately upon application initialization
    QuranASRModel.get_instance()

@app.get("/health")
def health_check():
    return {"status": "online", "model": "whisper-base-ar-quran"}

app.include_router(websocket_router)
