import torch
from transformers import pipeline

model_id = "MaddoggProduction/whisper-l-v3-turbo-quran-lora-dataset-mix"
# model_id = "rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v_final"

class QuranASRModel:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            print(f"📦 Loading Whisper Turbo model ('{model_id}')...")
            # Automatically use CUDA GPU if available, fallback to CPU
            device = 0 if torch.cuda.is_available() else -1
            
            # 1. Load the pipeline directly. No generation config patching is needed.
            cls._instance = pipeline(
                "automatic-speech-recognition",
                model=model_id,
                device=device,
            )
            
            print("✅ Model loaded successfully and ready for inference.")
            
        return cls._instance