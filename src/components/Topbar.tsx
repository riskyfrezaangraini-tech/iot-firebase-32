import React from 'react';
import { useIoT } from '../context/IoTContext';
import { Menu, ShieldAlert, CheckCircle, Database } from 'lucide-react';

interface TopbarProps {
  onMenuToggle: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuToggle }) => {
  const { firebaseError, user } = useIoT();

  return (
    <header className="bg-[#161B26] border-b border-gray-800 px-6 py-4 sticky top-0 z-30 flex items-center justify-between" id="topbar-header">
      
      {/* Hamburger & Brand Title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuToggle}
          className="p-1.5 text-slate-300 hover:text-white bg-[#0F1117] border border-gray-800 rounded-lg lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-100 font-sans tracking-tight leading-tight">
            Firebase IoT Control Dashboard
          </h2>
          <p className="text-[10px] text-gray-400 mt-0.5 hidden sm:block font-mono">
            Sistem Pemantauan dan Pengendali Jarak Jauh ESP32
          </p>
        </div>
      </div>

      {/* Network / Firebase Status Indicator (Highly functional for debug) */}
      <div className="flex items-center gap-3">
        {firebaseError ? (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-650/10 border border-red-600/20 text-red-400 text-xs font-medium rounded-full font-mono">
            <ShieldAlert className="w-4 h-4 text-red-450 animate-bounce" />
            <span>DB Error: {firebaseError.substring(0, 15)}...</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold rounded-full font-mono">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
            <span className="hidden xs:inline">DB Connected</span>
            <span className="xs:hidden">Connected</span>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#0F1117] border border-gray-800 rounded-xl text-gray-400 text-xs font-mono">
          <Database className="w-3.5 h-3.5" />
          <span>Realtime Database</span>
        </div>
      </div>

    </header>
  );
};
