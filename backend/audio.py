import numpy as np

class AudioBuffer:
    def __init__(self):
        self.buffer = np.array([], dtype=np.float32)

    def append(self, chunk_bytes: bytes):
        """Converts incoming raw binary float32 chunks into a numpy array and appends to buffer."""
        chunk = np.frombuffer(chunk_bytes, dtype=np.float32)
        self.buffer = np.concatenate((self.buffer, chunk))

    def get_audio_data(self) -> np.ndarray:
        return self.buffer

    def clear(self):
        self.buffer = np.array([], dtype=np.float32)
