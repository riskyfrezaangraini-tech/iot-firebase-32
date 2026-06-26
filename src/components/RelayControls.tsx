import React from 'react';
import { useIoT } from '../context/IoTContext';
import { Power, ToggleLeft, ToggleRight, LayoutGrid, Zap, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

export const RelayControls: React.FC = () => {
  const { relayData, modeData, setRelay, setAllRelays, setLightMode } = useIoT();

  // Helper arrays for simple mapping
  const relays = [
    { key: 'relay1' as const, label: 'Lampu Teras (Relay 1)', index: 1 },
    { key: 'relay2' as const, label: 'Lampu Utama (Relay 2)', index: 2 },
    { key: 'relay3' as const, label: 'Lampu Kamar (Relay 3)', index: 3 },
    { key: 'relay4' as const, label: 'Lampu Dapur (Relay 4)', index: 4 },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="relay-controls-section">
      
      {/* 1. Independent Relay Controller */}
      <div className="col-span-1 xl:col-span-2 bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between" id="independent-relays-card">
        <div>
          <div className="flex justify-between items-center mb-5 border-b border-gray-800 pb-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Relay Control Center
              </h2>
              <p className="text-[10px] text-gray-500 mt-1 font-mono">
                Sinkronisasi otomatis real-time ke ESP32 GPIO
              </p>
            </div>
          </div>

          {/* Precise 4-column high density layout */}
          <div className="grid grid-cols-4 gap-4">
            {relays.map((relay) => {
              const isOn = relayData[relay.key];
              return (
                <button
                  key={relay.key}
                  type="button"
                  onClick={() => setRelay(relay.key, !isOn)}
                  className={`flex flex-col items-center justify-center gap-2 py-6 rounded-lg transition-all cursor-pointer active:scale-95 ${
                    isOn 
                      ? 'border border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                      : 'border border-gray-700 bg-gray-800/80 text-gray-500 hover:bg-gray-800'
                  }`}
                  id={`relay-box-${relay.index}`}
                >
                  <span className="text-[10px] font-bold font-mono tracking-wider">RELAY {relay.index}</span>
                  <span className="text-lg font-black tracking-tight">{isOn ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>

          {/* Master quick switches */}
          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => setAllRelays(true)}
              className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-bold uppercase transition-colors pointer-events-auto cursor-pointer"
            >
              Master ON
            </button>
            <button
              type="button"
              onClick={() => setAllRelays(false)}
              className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-slate-200 rounded text-[10px] font-bold uppercase transition-colors pointer-events-auto cursor-pointer"
            >
              Master OFF
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-gray-800 flex items-center gap-2 text-[10px] text-gray-500 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          <span>Indikator lampu akan langsung mengikuti perubahan database.</span>
        </div>
      </div>

      {/* 2. Light Variation Modes */}
      <div className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between" id="variation-modes-card">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
            Lighting Mode
          </h2>

          <div className="grid grid-cols-1 gap-2.5">
            {/* KIRI KANAN */}
            <button
              type="button"
              onClick={() => setLightMode('KIRI_KANAN')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all cursor-pointer ${
                modeData.name === 'KIRI_KANAN'
                  ? 'bg-indigo-600/10 border border-indigo-600/30 text-indigo-400'
                  : 'bg-gray-800 border border-gray-700 text-gray-500 hover:bg-gray-750'
              }`}
            >
              <span className="text-xs font-bold font-sans">KIRI - KANAN</span>
              {modeData.name === 'KIRI_KANAN' ? (
                <span className="text-[8px] px-2 py-0.5 bg-indigo-600 text-white rounded-full uppercase font-bold tracking-wider">Active</span>
              ) : (
                <span className="text-[8px] px-2 py-0.5 bg-gray-700 text-gray-400 rounded-full uppercase font-bold tracking-wider">Pilih</span>
              )}
            </button>

            {/* STROBO */}
            <button
              type="button"
              onClick={() => setLightMode('STROBO')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all cursor-pointer ${
                modeData.name === 'STROBO'
                  ? 'bg-indigo-600/10 border border-indigo-600/30 text-indigo-400'
                  : 'bg-gray-800 border border-gray-700 text-gray-500 hover:bg-gray-750'
              }`}
            >
              <span className="text-xs font-bold font-sans">STROBO FLASH</span>
              {modeData.name === 'STROBO' ? (
                <span className="text-[8px] px-2 py-0.5 bg-indigo-600 text-white rounded-full uppercase font-bold tracking-wider">Active</span>
              ) : (
                <span className="text-[8px] px-2 py-0.5 bg-gray-700 text-gray-400 rounded-full uppercase font-bold tracking-wider">Pilih</span>
              )}
            </button>

            {/* NORMAL MODE (RESET) */}
            <button
              type="button"
              onClick={() => setLightMode('NORMAL')}
              className={`flex items-center justify-center px-4 py-3 border rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                modeData.name === 'NORMAL'
                  ? 'bg-emerald-600/20 border-emerald-600/40 text-emerald-400'
                  : 'bg-red-600/10 border-red-650/30 text-red-400 hover:bg-red-600/20'
              }`}
            >
              Reset to Normal
            </button>
          </div>
        </div>

        {/* Info label */}
        <div className="mt-4 p-3 bg-[#0F1117] rounded-xl border border-gray-800 flex items-center gap-2.5">
          <div className="p-1.5 bg-gray-800 rounded text-gray-400">
            <Volume2 className="w-4 h-4 animate-bounce text-blue-500" />
          </div>
          <span className="text-[10px] text-gray-400 font-sans leading-tight">
            Gunakan perintah suara seperti <strong className="text-blue-400">"aktifkan variasi satu"</strong> untuk menguji.
          </span>
        </div>
      </div>

    </div>
  );
};
