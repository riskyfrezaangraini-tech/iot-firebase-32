import React, { useState, useEffect, useRef } from 'react';
import { useIoT } from '../context/IoTContext';
import { Mic, MicOff, Check, AlertCircle, Play, Sparkles, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const VoiceAssistant: React.FC = () => {
  const { setRelay, setAllRelays, setLightMode, addLog } = useIoT();
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [matchedCommand, setMatchedCommand] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const recognitionRef = useRef<any>(null);

  // Available commands for matching and display
  const voiceCommands = [
    { text: 'nyalakan lampu satu', label: 'Lampu 1 ON', action: () => setRelay('relay1', true) },
    { text: 'matikan lampu satu', label: 'Lampu 1 OFF', action: () => setRelay('relay1', false) },
    { text: 'nyalakan lampu dua', label: 'Lampu 2 ON', action: () => setRelay('relay2', true) },
    { text: 'matikan lampu dua', label: 'Lampu 2 OFF', action: () => setRelay('relay2', false) },
    { text: 'nyalakan lampu tiga', label: 'Lampu 3 ON', action: () => setRelay('relay3', true) },
    { text: 'matikan lampu tiga', label: 'Lampu 3 OFF', action: () => setRelay('relay3', false) },
    { text: 'nyalakan lampu empat', label: 'Lampu 4 ON', action: () => setRelay('relay4', true) },
    { text: 'matikan lampu empat', label: 'Lampu 4 OFF', action: () => setRelay('relay4', false) },
    { text: 'nyalakan semua lampu', label: 'Semua Lampu ON', action: () => setAllRelays(true) },
    { text: 'matikan semua lampu', label: 'Semua Lampu OFF', action: () => setAllRelays(false) },
    { text: 'aktifkan variasi satu', label: 'Variasi 1 (Kiri-Kanan)', action: () => setLightMode('KIRI_KANAN') },
    { text: 'aktifkan variasi dua', label: 'Variasi 2 (Strobo)', action: () => setLightMode('STROBO') },
    { text: 'hentikan variasi', label: 'Sistem Reset (Normal)', action: () => setLightMode('NORMAL') },
  ];

  useEffect(() => {
    // Check SpeechRecognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'id-ID';

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('Mendengarkan...');
      setMatchedCommand('');
      setErrorMessage('');
    };

    recognition.onerror = (event: any) => {
      console.error('Speech Recognition Error', event);
      if (event.error === 'not-allowed') {
        setErrorMessage('Aksen mikrofon ditolak oleh browser / iframe.');
      } else {
        setErrorMessage(`Kesalahan mikrofon: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript.toLowerCase().trim();
      setTranscript(resultText);
      handleProcessVoiceCommand(resultText);
    };

    recognitionRef.current = recognition;
  }, []);

  const handleProcessVoiceCommand = (text: string) => {
    // Find matching command
    const matched = voiceCommands.find(cmd => {
      // Direct string comparison or small subset regex
      const cleanInput = text.replace(/[^a-zA-Z0-9 ]/g, '').trim();
      return cleanInput.includes(cmd.text) || cmd.text.includes(cleanInput);
    });

    if (matched) {
      setMatchedCommand(matched.text);
      matched.action();
      addLog(`Perintah suara dikenali: "${matched.text}"`, 'success');
    } else {
      setMatchedCommand('');
      addLog(`Perintah suara tidak dikenali: "${text}"`, 'warning');
    }
  };

  const startListening = () => {
    if (!isSupported) return;
    try {
      recognitionRef.current.start();
    } catch (e: any) {
      console.error(e);
      // If already started, ignore
    }
  };

  const stopListening = () => {
    if (!isSupported) return;
    try {
      recognitionRef.current.stop();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between" id="voice-assistant-card">
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Mic className="w-4 h-4 text-blue-500" />
              Kontrol Suara (Web Speech API)
            </h3>
            <p className="text-[10px] text-gray-500 mt-0.5 font-mono">
              Pemrosesan lokal Bahasa Indonesia (id-ID)
            </p>
          </div>

          <span className="flex h-2.5 w-2.5 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isListening ? 'bg-blue-500' : 'bg-slate-600'}`} />
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isListening ? 'bg-blue-500' : 'bg-slate-500'}`} />
          </span>
        </div>

        {/* Dynamic Speech Processing Display */}
        <div className="bg-[#0F1117] rounded-xl p-4 border border-gray-800 mb-5 relative overflow-hidden">
          <div className="flex border-b border-gray-800 pb-2 mb-2 justify-between items-center text-[10px] font-mono text-gray-500 uppercase tracking-wider">
            <span>Status Perekaman</span>
            <span>Web Speech API</span>
          </div>

          {!isSupported ? (
            <div className="flex items-center gap-2 text-rose-400 text-xs py-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Browser tidak mendukung Web Speech API atau memblokir akses dalam frame.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {/* Transcript */}
              <div className="text-sm font-medium">
                <span className="text-slate-500 mr-2 text-xs font-mono">Input:</span>
                <span className={`${isListening ? 'text-blue-400 animate-pulse' : 'text-slate-200'}`}>
                  {transcript || '(Belum ada suara)'}
                </span>
              </div>

              {/* Matched Action */}
              {matchedCommand && (
                <div className="flex items-center gap-1.5 text-xs text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20 w-fit">
                  <Check className="w-3.5 h-3.5" />
                  <span>Command Cocok: <strong>{matchedCommand}</strong></span>
                </div>
              )}

              {errorMessage && (
                <div className="text-[11px] text-amber-400 bg-amber-500/5 px-2.5 py-1.5 rounded-lg border border-amber-500/15">
                  {errorMessage}
                </div>
              )}
            </div>
          )}

          {/* Core Recording Trigger Button */}
          <div className="flex gap-3 mt-4">
            {isListening ? (
              <button
                type="button"
                onClick={stopListening}
                disabled={!isSupported}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-500 rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                <MicOff className="w-4 h-4 animate-bounce" />
                Matikan Mikrofon
              </button>
            ) : (
              <button
                type="button"
                onClick={startListening}
                disabled={!isSupported}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-lg shadow-blue-500/10"
              >
                <Mic className="w-4 h-4" />
                Mulai Bicara (id-ID)
              </button>
            )}
          </div>
        </div>

        {/* High Density specialized active voice indicator */}
        {isListening && (
          <div className="bg-[#1C222D] p-3 rounded-xl border-2 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)] flex flex-col items-center gap-2 mb-5">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div className="text-center">
              <p className="text-blue-400 text-xs font-bold uppercase tracking-widest">Voice Control Active</p>
              <p className="text-[10px] text-gray-400 italic mt-0.5">"Matikan semua lampu"</p>
            </div>
          </div>
        )}
      </div>

      {/* Manual Commands clickable shortcut list (VERY CRITICAL for sandbox compliance & reliability!) */}
      <div className="border-t border-gray-800 pt-3">
        <span className="text-[10px] uppercase font-mono text-gray-500 tracking-wider flex items-center gap-1 mb-2">
          <Command className="w-3 h-3 text-blue-500" />
          Katalog Perintah Suara Bahasa Indonesia
        </span>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
          {voiceCommands.map((command, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTranscript(command.text);
                setMatchedCommand(command.text);
                command.action();
                addLog(`Perintah diklik manual: "${command.text}"`, 'success');
              }}
              className="px-2 py-1 bg-[#0F1117] hover:bg-[#1C222D] active:bg-[#0F1117] text-slate-400 hover:text-slate-250 rounded border border-gray-800 text-[10px] font-mono hover:border-blue-500/40 cursor-pointer transition-all flex items-center gap-1 shrink-0 select-none"
            >
              <Play className="w-2.5 h-2.5 text-blue-500 shrink-0" />
              <span>"{command.text}"</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
