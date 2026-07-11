import torch
from transformers import pipeline, GenerationConfig

model = "tarteel-ai/whisper-base-ar-quran"
# model = "MaddoggProduction/whisper-l-v3-turbo-quran-lora-dataset-mix"

class QuranASRModel:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            print("📦 Loading Tarteel AI Whisper model ('tarteel-ai/whisper-base-ar-quran')...")
            # Automatically use CUDA GPU if available, fallback to CPU
            device = 0 if torch.cuda.is_available() else -1
            
            # 1. Load the pipeline with the fine-tuned Tarteel weights
            cls._instance = pipeline(
                "automatic-speech-recognition",
                model=model,
                device=device,
            )
            
            # 2. Fix the outdated generation config issue
            print("⚙️ Patching generation config to support 'language' keyword...")
            # We fetch the config from the underlying base model architecture
            generation_config = GenerationConfig.from_pretrained("openai/whisper-base")
            
            # 3. Apply the modern config to our loaded model instance in memory
            cls._instance.model.generation_config = generation_config
            
            print("✅ Model loaded successfully and ready for inference.")
            
        return cls._instance