import React from 'react';
import { useIoT } from '../context/IoTContext';
import { Terminal, Database, Trash2, Calendar } from 'lucide-react';
import { ref, set } from 'firebase/database';
import { db } from '../firebase';

export const HistoryLogs: React.FC = () => {
  const { logs, isAuthenticated } = useIoT();

  const handleClearLogs = async () => {
    if (!db || !isAuthenticated) return;
    try {
      const logsRef = ref(db, 'logs');
      await set(logsRef, null); // Deletes all logs in Firebase Realtime Database
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between" id="system-logs-section">
      <div>
        <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              System Logs
            </h2>
            <p className="text-[10px] text-gray-500 mt-1 font-mono">
              Aliran riwayat runtime dari Firebase Database
            </p>
          </div>
          {logs.length > 0 && (
            <button
              onClick={handleClearLogs}
              className="p-1 px-2.5 bg-gray-800 border border-gray-700 text-slate-400 hover:text-slate-200 hover:bg-gray-700 rounded-lg text-[10px] font-mono flex items-center gap-1.5 cursor-pointer select-none transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Logs
            </button>
          )}
        </div>

        {/* Streaming Logs list */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1" id="logs-scrollbar">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500 border border-dashed border-gray-800 rounded-xl">
              <Database className="w-8 h-8 text-gray-700 mb-2 animate-bounce" />
              <p className="text-xs font-mono">Belum ada aktivitas log tercatat</p>
              <p className="text-[10px] mt-1 max-w-xs px-4">
                Operasikan relay, perbarui parameter sensor, atau jalankan perintah suara untuk menambahkan entri.
              </p>
            </div>
          ) : (
            logs.map((log) => {
              // Color badges mapped based on type
              const typeClasses = {
                success: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
                danger: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
                warning: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
                info: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
              }[log.type || 'info'];

              return (
                <div 
                  key={log.id}
                  className="p-3 bg-[#0F1117] rounded-xl border border-gray-800/60 hover:border-gray-800 flex flex-col sm:flex-row justify-between gap-2.5 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    {/* Log status category dot/badge */}
                    <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-mono font-semibold border ${typeClasses} shrink-0 mt-0.5`}>
                      {log.type || 'info'}
                    </span>
                    <span className="text-xs text-slate-300 font-sans leading-relaxed">
                      {log.message}
                    </span>
                  </div>
                  
                  {/* Timestamp */}
                  <span className="text-[10px] font-mono text-gray-500 whitespace-nowrap self-end sm:self-center flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-gray-600" />
                    {log.timestamp}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-800 text-[10px] font-mono text-gray-500 flex items-center justify-between">
        <span>Kapasitas buffer: 30 logs terbaru</span>
        <span>Protokol: WebSockets RTDB</span>
      </div>
    </div>
  );
};
