import { useState, useRef, useCallback } from "react";

export const useWebSocketAudio = (wsUrl: string) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const startRecording = useCallback(async () => {
    setError(null);
    setTranscription("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
        },
      });
      streamRef.current = stream;

      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        // Enforce native 16kHz capture to match model expectations
        const audioContext = new AudioContextClass({ sampleRate: 16000 });
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (socket.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0); // Float32Array Mono
            socket.send(inputData.buffer); // Direct stream over WS
          }
        };

        source.connect(processor);
        processor.connect(audioContext.destination);
        setIsRecording(true);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.text !== undefined) {
            setTranscription(data.text);
          }
        } catch (err) {
          console.error("Error parsing WS response payload:", err);
        }
      };

      socket.onerror = () => {
        setError("WebSocket pipeline error. Ensure backend is up.");
      };

      socket.onclose = () => {
        setIsRecording(false);
      };

    } catch (err: any) {
      setError(err.message || "Microphone authorization or capture failed.");
      stopRecording();
    }
  }, [wsUrl]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
  }, []);

  return { isRecording, transcription, error, startRecording, stopRecording };
};
