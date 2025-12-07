import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, RotateCcw, Download } from 'lucide-react';
import Visualizer from './components/Visualizer';
import EffectControls from './components/EffectControls';
import LyricsGenerator from './components/LyricsGenerator';
import { playAudioWithEffects, stopAudio, getAudioContext } from './utils/audioProcessor';
import { AudioEffects, RecorderState } from './types';
import { DEFAULT_EFFECTS } from './constants';

const App: React.FC = () => {
  const [recorderState, setRecorderState] = useState<RecorderState>(RecorderState.IDLE);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [effects, setEffects] = useState<AudioEffects>(DEFAULT_EFFECTS);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/ogg; codecs=opus' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setRecorderState(RecorderState.READY);
        
        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.start();
      setRecorderState(RecorderState.RECORDING);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recorderState === RecorderState.RECORDING) {
      mediaRecorderRef.current.stop();
      // State change handled in onstop
    }
  };

  const togglePlayback = async () => {
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
      return;
    }

    if (!audioBlob) return;

    try {
      setIsPlaying(true);
      const arrayBuffer = await audioBlob.arrayBuffer();
      const ctx = getAudioContext();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      
      await playAudioWithEffects(audioBuffer, effects, () => {
        setIsPlaying(false);
      });
    } catch (err) {
      console.error("Playback error:", err);
      setIsPlaying(false);
    }
  };

  const resetRecording = () => {
    stopAudio();
    setIsPlaying(false);
    setAudioBlob(null);
    setAudioUrl(null);
    setRecorderState(RecorderState.IDLE);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 tracking-tighter">
              VocalTune Studio
            </h1>
            <p className="text-slate-400 mt-1">Record. FX. Produce.</p>
          </div>
          <div className="hidden md:block text-right">
            <span className="text-xs text-slate-500 border border-slate-700 rounded px-2 py-1">v1.0.0</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Workspace (Recorder & FX) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Recorder Card */}
            <div className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700 relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${recorderState === RecorderState.RECORDING ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`} />
                  Recording Booth
                </h2>
                {recorderState === RecorderState.READY && (
                  <button onClick={resetRecording} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors">
                    <RotateCcw className="w-3 h-3" /> New Take
                  </button>
                )}
              </div>

              {/* Visualizer Area */}
              <div className="mb-8 relative">
                {recorderState === RecorderState.IDLE && !audioBlob && (
                  <div className="w-full h-32 bg-slate-900 rounded-lg border border-slate-700 flex items-center justify-center text-slate-500">
                    <p>Press Record to start</p>
                  </div>
                )}
                {(recorderState === RecorderState.RECORDING) && (
                  <Visualizer stream={streamRef.current} isRecording={true} />
                )}
                {recorderState === RecorderState.READY && audioBlob && (
                  <div className="w-full h-32 bg-slate-900 rounded-lg border border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/20 to-purple-900/20" />
                     <p className="text-cyan-400 font-mono text-lg z-10">WAVEFORM CAPTURED</p>
                     <p className="text-slate-500 text-xs z-10 mt-2">Ready for FX processing</p>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex justify-center gap-4">
                {recorderState === RecorderState.IDLE && (
                  <button
                    onClick={startRecording}
                    className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 transition-all shadow-lg hover:shadow-red-500/50"
                  >
                    <Mic className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                  </button>
                )}
                
                {recorderState === RecorderState.RECORDING && (
                  <button
                    onClick={stopRecording}
                    className="group flex items-center justify-center w-16 h-16 rounded-full bg-slate-700 hover:bg-slate-600 transition-all border-2 border-red-500/50"
                  >
                    <Square className="w-6 h-6 text-red-500 fill-current" />
                  </button>
                )}

                {recorderState === RecorderState.READY && (
                  <div className="flex gap-4">
                     <button
                      onClick={togglePlayback}
                      className={`flex items-center justify-center w-16 h-16 rounded-full transition-all shadow-lg ${
                        isPlaying 
                          ? 'bg-yellow-500 hover:bg-yellow-400 shadow-yellow-500/30' 
                          : 'bg-green-500 hover:bg-green-400 shadow-green-500/30'
                      }`}
                    >
                      {isPlaying ? <Square className="w-6 h-6 text-white fill-current" /> : <Play className="w-8 h-8 text-white ml-1 fill-current" />}
                    </button>
                    
                    {audioUrl && (
                      <a
                        href={audioUrl}
                        download="my-vocal-track.ogg"
                        className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-700 hover:bg-slate-600 transition-all border border-slate-600"
                      >
                        <Download className="w-6 h-6 text-slate-300" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Effects Panel */}
            <EffectControls effects={effects} setEffects={setEffects} />
          </div>

          {/* Sidebar (Lyrics) */}
          <div className="lg:col-span-4 h-full min-h-[500px]">
            <LyricsGenerator />
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
