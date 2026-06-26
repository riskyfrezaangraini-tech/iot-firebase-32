import React, { useState } from 'react';
import { useIoT } from '../context/IoTContext';
import { Thermometer, Droplets, Cpu, Wifi, WifiOff, RefreshCw, Send, Radio } from 'lucide-react';
import { motion } from 'motion/react';

export const TelemetryCards: React.FC = () => {
  const { sensorData, deviceData, updateSensorData, updateDeviceStatus, isAuthenticated } = useIoT();

  // Local state for the ESP32 manual simulator controls
  const [simTemp, setSimTemp] = useState<number>(sensorData.temperature);
  const [simHum, setSimHum] = useState<number>(sensorData.humidity);
  const [simStatus, setSimStatus] = useState<string>(deviceData.status);
  const [simIp, setSimIp] = useState<string>(deviceData.ipAddress);

  const [savingSensor, setSavingSensor] = useState<boolean>(false);
  const [savingDevice, setSavingDevice] = useState<boolean>(false);

  // Sync simulator sliders with real-time values if not actively editing
  const handleSyncSimInput = () => {
    setSimTemp(sensorData.temperature);
    setSimHum(sensorData.humidity);
    setSimStatus(deviceData.status);
    setSimIp(deviceData.ipAddress);
  };

  const handleUpdateSensor = async () => {
    if (!isAuthenticated) return;
    setSavingSensor(true);
    try {
      await updateSensorData(Number(simTemp), Number(simHum));
    } finally {
      setSavingSensor(false);
    }
  };

  const handleUpdateDevice = async () => {
    if (!isAuthenticated) return;
    setSavingDevice(true);
    try {
      const nextStatus = simStatus === 'online' ? 'offline' : 'online';
      setSimStatus(nextStatus);
      await updateDeviceStatus(nextStatus, simIp);
    } finally {
      setSavingDevice(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="telemetry-section col-3">
      {/* 1. Suhu Monitor Card */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-lg flex items-center justify-between relative overflow-hidden"
        id="suhu-card"
      >
        <div className="z-10">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-sans">Temperature</p>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">{sensorData.temperature}</span>
            <span className="text-xl font-bold text-orange-500">°C</span>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-gray-500 font-mono">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-500" />
            Updated {sensorData.lastUpdate}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20">
          <Thermometer className="w-8 h-8" />
        </div>
        {/* Glow behind the circle icon */}
        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
      </motion.div>

      {/* 2. Kelembapan Monitor Card */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-lg flex items-center justify-between relative overflow-hidden"
        id="kelembaban-card"
      >
        <div className="z-10">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-sans">Humidity</p>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">{sensorData.humidity}</span>
            <span className="text-xl font-bold text-blue-500">%</span>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-gray-500 font-mono">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
            Stability: Good
          </div>
        </div>
        <div className="p-4 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
          <Droplets className="w-8 h-8" />
        </div>
        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
      </motion.div>

      {/* 3. Status Perangkat (ESP32) Card */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-lg flex items-center justify-between relative overflow-hidden"
        id="esp32-status-card"
      >
        <div className="z-10">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-sans">Device Status</p>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-3 h-3 rounded-full ${deviceData.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'} `} />
            <span className="text-2xl font-bold text-white uppercase tracking-wider font-mono">
              ESP32-V1
            </span>
          </div>
          <div className="mt-3 text-[10px] text-gray-500 font-mono flex flex-wrap gap-2">
            <span className="px-2 py-0.5 bg-gray-800 rounded">RSSI: -45dBm</span>
            <span className="px-2 py-0.5 bg-gray-800 rounded">IP: {deviceData.ipAddress}</span>
          </div>
        </div>
        <div className={`p-4 rounded-xl border ${deviceData.status === 'online' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'} `}>
          {deviceData.status === 'online' ? <Wifi className="w-8 h-8" /> : <WifiOff className="w-8 h-8" />}
        </div>
        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-green-500/5 rounded-full blur-2xl pointer-events-none" />
      </motion.div>

      {/* 4. Konsol ESP32 Emulator (Sangat Interaktif bagi Penguji!) */}
      <div className="col-span-1 lg:col-span-3 bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-md" id="esp32-emulator-card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-gray-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="text-blue-500 w-5 h-5 animate-pulse" />
              <h4 className="text-sm font-semibold text-slate-100 font-sans uppercase tracking-wider text-gray-400">
                ESP32 Hardware Simulation Console
              </h4>
              <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] uppercase px-2 py-0.5 rounded-full font-mono font-medium">
                Simulation Link
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Karena perangkat fisik ESP32 tidak terhubung secara langsung, gunakan panel ini untuk memanipulasi data sensor dan status gateway ESP32.
            </p>
          </div>
          <button 
            type="button"
            onClick={handleSyncSimInput}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-750 active:bg-gray-900 transition-colors rounded-lg text-xs font-semibold text-slate-200 border border-gray-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sinkronisasi Form
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Suhu Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Set Suhu:</span>
              <span className="text-orange-500 font-semibold">{simTemp} °C</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              step="0.1" 
              value={simTemp}
              onChange={(e) => setSimTemp(Number(e.target.value))}
              className="accent-orange-500 h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Rentang: 0°C sampai 50°C</span>
          </div>

          {/* Kelembaban Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Set Kelembapan:</span>
              <span className="text-blue-500 font-semibold">{simHum} %</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="99" 
              step="0.5" 
              value={simHum}
              onChange={(e) => setSimHum(Number(e.target.value))}
              className="accent-blue-500 h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Rentang: 10% sampai 99% RH</span>
          </div>

          {/* Device Control Actions */}
          <div className="flex items-center gap-3 md:justify-end">
            <button
              onClick={handleUpdateDevice}
              disabled={savingDevice}
              className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-medium transition-all cursor-pointer ${
                deviceData.status === 'online' 
                  ? 'bg-red-600/10 hover:bg-red-600/20 active:bg-gray-900 text-red-500 border-red-500/20' 
                  : 'bg-green-500/10 hover:bg-green-500/20 active:bg-gray-900 text-green-500 border-green-500/20'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${deviceData.status === 'online' ? 'animate-pulse' : ''}`} />
              {deviceData.status === 'online' ? 'Set Offline' : 'Set Online'}
            </button>

            <button
              onClick={handleUpdateSensor}
              disabled={savingSensor}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {savingSensor ? 'Kirim...' : 'Kirim Telemetri'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
