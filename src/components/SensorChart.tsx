import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { SensorData } from '../types';
import { Thermometer, Droplets } from 'lucide-react';

interface SensorChartProps {
  currentSensor: SensorData;
}

interface ChartPoint {
  time: string;
  temperature: number;
  humidity: number;
}

export const SensorChart: React.FC<SensorChartProps> = ({ currentSensor }) => {
  const [history, setHistory] = useState<ChartPoint[]>([]);

  // Append new record on sensor changes (only if it differs from the last point)
  useEffect(() => {
    if (!currentSensor) return;
    
    setHistory((prev) => {
      const lastPoint = prev[prev.length - 1];
      const newTime = currentSensor.lastUpdate;
      
      // Prevent duplicating identical records at the same time
      if (lastPoint && lastPoint.time === newTime && lastPoint.temperature === currentSensor.temperature && lastPoint.humidity === currentSensor.humidity) {
        return prev;
      }
      
      const updated = [
        ...prev,
        {
          time: newTime,
          temperature: currentSensor.temperature,
          humidity: currentSensor.humidity,
        },
      ];
      
      // Keep only last 15 entries for a compact view
      if (updated.length > 15) {
        return updated.slice(updated.length - 15);
      }
      return updated;
    });
  }, [currentSensor]);

  // Fallback initial data structure if history is thin
  const chartData = history.length > 0 ? history : [
    { time: '00:00', temperature: 28.5, humidity: 62.0 }
  ];

  return (
    <div className="bg-[#161B26] border border-gray-800 rounded-2xl p-6 shadow-xl" id="sensor-chart-card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
            Environmental History
          </h2>
          <p className="text-[10px] text-gray-500 mt-1 font-mono">
            Grafik dinamis ter-update dari Firebase Realtime Database
          </p>
        </div>
        
        {/* Legends / Badge */}
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-xs text-orange-500 font-bold">
            <Thermometer className="w-4 h-4 text-orange-500 animate-pulse" />
            Temp ({currentSensor.temperature}°C)
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-500 font-bold">
            <Droplets className="w-4 h-4 text-blue-500 animate-pulse" />
            Humid ({currentSensor.humidity}%)
          </div>
        </div>
      </div>

      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
             data={chartData}
             margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ea580c" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis 
              dataKey="time" 
              stroke="#4b5563" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#4b5563" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0F1117',
                borderColor: '#1F2937',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '11px',
                fontFamily: 'monospace'
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area
              type="monotone"
              dataKey="temperature"
              name="Suhu (°C)"
              stroke="#ea580c"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorTemp)"
            />
            <Area
              type="monotone"
              dataKey="humidity"
              name="Kelembapan (%)"
              stroke="#2563eb"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorHum)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
