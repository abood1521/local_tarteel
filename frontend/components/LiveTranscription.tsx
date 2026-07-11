"use client";

import React from "react";
import { useWebSocketAudio } from "../hooks/useWebSocketAudio";
import { Mic, MicOff, RefreshCw } from "lucide-react";

export default function LiveTranscription() {
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://youtubetimesaver.duckdns.org:8222/ws/asr";
  const { isRecording, transcription, error, startRecording, stopRecording } = useWebSocketAudio(wsUrl);

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="p-8 text-center border-b border-slate-100 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quran Live Recognition</h2>
        <p className="text-sm text-slate-500 mt-1">Recital verification using ASR neural engine</p>
      </div>

      <div className="p-8 flex flex-col items-center gap-6">
        <button
          onClick={toggleRecording}
          className={`relative p-6 rounded-full transition-all duration-300 transform active:scale-95 flex items-center justify-center ${isRecording
              ? "bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200 animate-pulse"
              : "bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100"
            }`}
        >
          {isRecording ? (
            <MicOff className="w-8 h-8 text-white" />
          ) : (
            <Mic className="w-8 h-8 text-white" />
          )}
        </button>

        <div className="flex items-center gap-2 text-sm font-medium">
          {isRecording ? (
            <span className="flex items-center gap-2 text-red-500">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              Listening to Recitation...
            </span>
          ) : (
            <span className="text-slate-400">Click button to begin reciting</span>
          )}
        </div>

        {error && (
          <div className="w-full p-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl text-center">
            {error}
          </div>
        )}

        <div className="w-full mt-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Real-time Transcription (Arabic Script)
          </label>
          <div
            dir="rtl"
            className="w-full min-h-[180px] p-6 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-3xl leading-relaxed text-right font-serif selection:bg-emerald-100 transition-all duration-200"
            style={{ fontFamily: "'Traditional Arabic', 'Amiri', 'Noto Naskh Arabic', serif" }}
          >
            {transcription || (
              <span className="text-slate-300 italic text-xl font-sans">
                النسخ سيظهر هنا عند البدء في التلاوة...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

