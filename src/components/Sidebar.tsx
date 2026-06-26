import React from 'react';
import { useIoT } from '../context/IoTContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { 
  X, Cpu, LogOut, Radio, Activity, LayoutDashboard, Shield, Play 
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, deviceData, addLog } = useIoT();

  const handleLogout = async () => {
    try {
      await addLog("Meninggalkan sesi dashboard (Logout)", 'warning');
      await signOut(auth);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {/* Background overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar navigation drawer */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#161B26] border-r border-gray-800 p-6 flex flex-col justify-between transform transition-transform duration-300 lg:relative lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        id="sidebar-container"
      >
        <div className="flex flex-col gap-8">
          {/* Header & Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg shadow-lg shadow-blue-600/20">
                <Cpu className="w-5 h-5 text-blue-100" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-100 leading-none tracking-tight">
                  FIREBASE IoT
                </h1>
                <span className="text-[10px] text-blue-400 font-mono tracking-wider">
                  DASHBOARD v1.0.0
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button 
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-100 bg-[#0F1117] border border-gray-800 rounded-lg lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Active Navigation Menu Links */}
          <nav className="flex flex-col gap-1.5">
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest px-3 mb-2 font-mono">
              Navigation
            </span>
            
            <a 
              href="#dashboard"
              className="flex items-center gap-3 px-4 py-3 bg-blue-600/10 text-blue-400 border-l-4 border-blue-600 font-semibold rounded-r-lg text-sm transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </a>

            <div className="px-4 py-3 text-gray-500 hover:text-gray-400 flex items-center justify-between text-xs font-mono leading-none border border-transparent">
              <span className="flex items-center gap-3">
                <Shield className="w-4 h-4" />
                Auth: Email
              </span>
              <span className="text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded uppercase font-semibold">
                Firebase
              </span>
            </div>
          </nav>

          {/* Hardware Connection Card */}
          <div className="bg-[#0F1117] p-4 rounded-xl border border-gray-800">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-2">
              Node Perangkat Keras
            </span>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${deviceData.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'} `} />
              <span className="text-xs font-semibold text-slate-200">
                Gateway ESP32 {deviceData.status === 'online' ? 'Online' : 'Offline'}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
              IP: {deviceData.status === 'online' ? deviceData.ipAddress : '0.0.0.0'}<br />
              Heartbeat: {deviceData.lastSeen}
            </p>
          </div>
        </div>

        {/* User Account footer and logout action */}
        <div className="flex flex-col gap-4 border-t border-gray-800 pt-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold text-white border border-gray-800">
              {user?.email ? user.email.slice(0, 2).toUpperCase() : 'US'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-100 truncate">
                {user?.email || 'Guest User'}
              </p>
              <span className="text-[9px] text-gray-400 font-mono italic">
                Verified: {user?.emailVerified ? 'True' : 'False'}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-500 transition-colors rounded-xl text-xs font-semibold cursor-pointer select-none"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Keluar Sesi
          </button>
        </div>
      </aside>
    </>
  );
};
