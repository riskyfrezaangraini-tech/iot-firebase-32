import React, { useState } from 'react';
import { IoTProvider, useIoT } from './context/IoTContext';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { TelemetryCards } from './components/TelemetryCards';
import { SensorChart } from './components/SensorChart';
import { RelayControls } from './components/RelayControls';
import { VoiceAssistant } from './components/VoiceAssistant';
import { HistoryLogs } from './components/HistoryLogs';
import { Loader2, Sparkles, Cpu } from 'lucide-react';

function DashboardContent() {
  const { isAuthenticated, loading, sensorData, isDemoMode } = useIoT();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F1117] flex flex-col justify-center items-center px-4" id="loading-screen">
        <div className="relative flex flex-col items-center">
          {/* Animated pulsing glow backdrop */}
          <div className="absolute -inset-4 bg-blue-500/10 rounded-full blur-xl animate-pulse" />
          
          <div className="bg-[#161B26] border border-gray-800 p-6 rounded-2xl flex flex-col items-center relative z-10 shadow-2xl">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
            <h4 className="text-slate-100 font-sans font-semibold text-sm">Menghubungkan Firebase IoT...</h4>
            <p className="text-[11px] text-slate-500 font-mono mt-1 text-center max-w-xs">
              Menyeimbangkan saluran websocket ke real-time database cluster.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-[#0F1117] flex text-slate-100 font-sans" id="app-workspace">
      
      {/* 1. Left Navigation Navigation Panel Drawer (collapsible drawer) */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* 2. Main content panels viewport container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        
        {/* Topbar Header */}
        <Topbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        {/* Workspace Panels container */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full flex-1">
          
          {/* Demo Sandbox Alert Ribbon if active */}
          {isDemoMode && (
            <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs rounded-2xl flex items-center justify-between gap-4 shadow-lg shadow-cyan-500/5">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 animate-pulse" />
                <span>
                  Anda sedang menjelajahi dashboard menggunakan <strong>Mode Sandbox Emulasi</strong>. Semua slider, sakelar relay, dan asisten suara akan beroperasi penuh secara lokal!
                </span>
              </div>
              <span className="hidden sm:inline bg-cyan-400/25 text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border border-cyan-400/40 tracking-wider">
                Demo Bypassed
              </span>
            </div>
          )}

          {/* SECTION A: General Telemetries Monitors (Suhu, Kelembaban, ESP32 gateway + physical simulator) */}
          <TelemetryCards />

          {/* SECTION B: Graphics Telemetry and Assistant (Voice controls, Indonesia pattern recognition) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="section-graphics">
            <div className="lg:col-span-2">
              <SensorChart currentSensor={sensorData} />
            </div>
            <div className="lg:col-span-1">
              <VoiceAssistant />
            </div>
          </div>

          {/* SECTION C: Physical Distributed Relays Switches & Logs timeline viewer */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="section-controls-logs">
            <div className="lg:col-span-2">
              <RelayControls />
            </div>
            <div className="lg:col-span-1">
              <HistoryLogs />
            </div>
          </div>

        </main>

        {/* Footer info panels */}
        <footer className="px-6 py-4 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-2.5 text-xs text-slate-500 font-mono">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-slate-700" />
            <span>Firebase IoT Control Dashboard &copy; 2026. Made as requested.</span>
          </div>
          <div className="flex gap-4">
            <span>Server Ingress: Port 3000</span>
            <span>Target: static SPA</span>
          </div>
        </footer>

      </div>

    </div>
  );
}

export default function App() {
  return (
    <IoTProvider>
      <DashboardContent />
    </IoTProvider>
  );
}
