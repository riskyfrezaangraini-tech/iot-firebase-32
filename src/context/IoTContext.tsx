import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, onValue, set, update, push } from 'firebase/database';
import { auth, db } from '../firebase';
import { SensorData, RelayData, ModeData, DeviceData, SystemLog, LightVariation } from '../types';

interface IoTContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  sensorData: SensorData;
  relayData: RelayData;
  modeData: ModeData;
  deviceData: DeviceData;
  logs: SystemLog[];
  firebaseError: string | null;
  setFirebaseError: (val: string | null) => void;
  setRelay: (relayKey: 'relay1' | 'relay2' | 'relay3' | 'relay4', value: boolean) => Promise<void>;
  setAllRelays: (value: boolean) => Promise<void>;
  setLightMode: (modeName: LightVariation) => Promise<void>;
  addLog: (message: string, type?: 'info' | 'success' | 'warning' | 'danger') => Promise<void>;
  updateSensorData: (temperature: number, humidity: number) => Promise<void>;
  updateDeviceStatus: (status: string, ipAddress: string) => Promise<void>;
  isDemoMode: boolean;
  bypassAuthAsDemo: () => void;
}

const IoTContext = createContext<IoTContextType | undefined>(undefined);

export const IoTProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Initial values as fallbacks (rendered immediately before first sync or if db is empty)
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: 28.5,
    humidity: 62.0,
    lastUpdate: new Date().toLocaleTimeString('id-ID'),
  });

  const [relayData, setRelayData] = useState<RelayData>({
    relay1: false,
    relay2: false,
    relay3: false,
    relay4: false,
  });

  const [modeData, setModeData] = useState<ModeData>({
    name: 'NORMAL',
    active: false,
  });

  const [deviceData, setDeviceData] = useState<DeviceData>({
    status: 'online',
    ipAddress: '192.168.1.100',
    lastSeen: new Date().toLocaleDateString('id-ID') + ' ' + new Date().toLocaleTimeString('id-ID'),
  });

  const [logs, setLogs] = useState<SystemLog[]>([]);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (isDemoMode) return; // Ignore regular auth listener if bypassed as demo
      setUser(currentUser);
      setIsAuthenticated(!!currentUser);
      setLoading(false);
      if (currentUser) {
        setFirebaseError(null);
      }
    });

    return () => unsubscribeAuth();
  }, [isDemoMode]);

  // Demo bypass trigger
  const bypassAuthAsDemo = () => {
    setIsDemoMode(true);
    setIsAuthenticated(true);
    setUser({
      email: 'demo@iot.com',
      emailVerified: true,
      uid: 'demo_user_123',
    } as any);
    setLoading(false);
    setFirebaseError(null);
    
    // Add default mock logs
    const initialMockLogs: SystemLog[] = [
      {
        id: 'mock_1',
        timestamp: new Date().toLocaleString('id-ID'),
        message: "Sistem IoT berhasil dijalankan dalam Mode Demo Offline.",
        type: 'success',
      },
      {
        id: 'mock_2',
        timestamp: new Date().toLocaleString('id-ID'),
        message: "Menghubungkan ke gateway ESP32 emulasi...",
        type: 'info',
      }
    ];
    setLogs(initialMockLogs);
  };

  // Helpers to push database changes
  const addLog = async (message: string, type: 'info' | 'success' | 'warning' | 'danger' = 'info') => {
    const formattedMsg = isDemoMode ? `[SANDBOX] ${message}` : message;
    
    if (isDemoMode) {
      const logId = 'log_' + Date.now();
      const newLog: SystemLog = {
        id: logId,
        timestamp: new Date().toLocaleString('id-ID'),
        message: formattedMsg,
        type,
      };
      setLogs(prev => [newLog, ...prev]);
      return;
    }

    if (!db || !auth.currentUser) return;
    try {
      const logsRef = ref(db, 'logs');
      const newLogRef = push(logsRef);
      await set(newLogRef, {
        timestamp: new Date().toLocaleString('id-ID'),
        message: formattedMsg,
        type,
      });
    } catch (error: any) {
      console.error("Gagal menambahkan log ke Realtime Database:", error);
    }
  };

  const setRelay = async (relayKey: 'relay1' | 'relay2' | 'relay3' | 'relay4', value: boolean) => {
    if (!isAuthenticated) return;

    if (isDemoMode) {
      setRelayData(prev => ({ ...prev, [relayKey]: value }));
      await addLog(`Relay ${relayKey.replace('relay', '')} diubah menjadi ${value ? 'ON' : 'OFF'}`, value ? 'success' : 'danger');
      return;
    }

    if (!db) return;
    try {
      const relayRef = ref(db, 'relay');
      await update(relayRef, {
        [relayKey]: value,
      });
      await addLog(`Relay ${relayKey.replace('relay', '')} diubah menjadi ${value ? 'ON' : 'OFF'}`, value ? 'success' : 'danger');
    } catch (error: any) {
      console.error(`Gagal update ${relayKey}:`, error);
      setFirebaseError(error.message);
    }
  };

  const setAllRelays = async (value: boolean) => {
    if (!isAuthenticated) return;

    if (isDemoMode) {
      setRelayData({
        relay1: value,
        relay2: value,
        relay3: value,
        relay4: value,
      });
      await addLog(`${value ? 'Menyalakan' : 'Mematikan'} semua relay`, value ? 'success' : 'warning');
      return;
    }

    if (!db) return;
    try {
      const relayRef = ref(db, 'relay');
      await update(relayRef, {
        relay1: value,
        relay2: value,
        relay3: value,
        relay4: value,
      });
      await addLog(`${value ? 'Menyalakan' : 'Mematikan'} semua relay`, value ? 'success' : 'warning');
    } catch (error: any) {
      console.error("Gagal update semua relay:", error);
      setFirebaseError(error.message);
    }
  };

  const setLightMode = async (modeName: LightVariation) => {
    if (!isAuthenticated) return;

    if (isDemoMode) {
      setModeData({
        name: modeName,
        active: modeName !== 'NORMAL',
      });
      await addLog(`Mode variasi lampu diubah ke: ${modeName}`, 'info');
      
      // Mimic physical change triggers if they choose strobe/kiri-kanan
      if (modeName === 'KIRI_KANAN') {
        setRelayData({ relay1: true, relay2: false, relay3: true, relay4: false });
      } else if (modeName === 'STROBO') {
        setRelayData({ relay1: true, relay2: true, relay3: true, relay4: true });
      } else {
        setRelayData({ relay1: false, relay2: false, relay3: false, relay4: false });
      }
      return;
    }

    if (!db) return;
    try {
      const modeRef = ref(db, 'mode');
      await update(modeRef, {
        name: modeName,
        active: modeName !== 'NORMAL',
      });
      await addLog(`Mode variasi lampu diubah ke: ${modeName}`, 'info');
    } catch (error: any) {
      console.error("Gagal update mode variasi:", error);
      setFirebaseError(error.message);
    }
  };

  const updateSensorData = async (temperature: number, humidity: number) => {
    if (!isAuthenticated) return;

    const timeString = new Date().toLocaleTimeString('id-ID');

    if (isDemoMode) {
      setSensorData({
        temperature,
        humidity,
        lastUpdate: timeString,
      });
      await addLog(`Update parameter sensor (Demo): Suhu ${temperature}°C, Kelembapan ${humidity}%`, 'info');
      return;
    }

    if (!db) return;
    try {
      const sensorRef = ref(db, 'sensor');
      await update(sensorRef, {
        temperature,
        humidity,
        lastUpdate: timeString,
      });
      await addLog(`Update parameter sensor: Suhu ${temperature}°C, Kelembapan ${humidity}%`, 'info');
    } catch (error: any) {
      console.error("Gagal update sensor manual:", error);
      setFirebaseError(error.message);
    }
  };

  const updateDeviceStatus = async (status: string, ipAddress: string) => {
    if (!isAuthenticated) return;

    if (isDemoMode) {
      setDeviceData({
        status,
        ipAddress,
        lastSeen: new Date().toLocaleString('id-ID'),
      });
      await addLog(`Gateway status diubah ke: ${status.toUpperCase()}`, status === 'online' ? 'success' : 'danger');
      return;
    }

    if (!db) return;
    try {
      const deviceRef = ref(db, 'device');
      await update(deviceRef, {
        status,
        ipAddress,
        lastSeen: new Date().toLocaleString('id-ID'),
      });
      await addLog(`Gateway status diubah ke: ${status.toUpperCase()}`, status === 'online' ? 'success' : 'danger');
    } catch (error: any) {
      console.error("Gagal update status perangkat:", error);
    }
  };

  // 2. Realtime Database Subscriptions: ONLY RUN AFTER SUCCESSFUL AUTH
  useEffect(() => {
    if (!db || !isAuthenticated || isDemoMode) {
      return;
    }

    // Clear any previous error messages when freshly starting subscription
    setFirebaseError(null);

    // Subscribe elements
    const sensorRef = ref(db, 'sensor');
    const unsubSensor = onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData({
          temperature: typeof data.temperature === 'number' ? data.temperature : 28.5,
          humidity: typeof data.humidity === 'number' ? data.humidity : 62.0,
          lastUpdate: data.lastUpdate || new Date().toLocaleTimeString('id-ID'),
        });
      } else {
        // If empty on FB, set initial node schema
        update(sensorRef, {
          temperature: 28.5,
          humidity: 62.0,
          lastUpdate: new Date().toLocaleTimeString('id-ID'),
        }).catch(err => console.debug("Init sensor fallback:", err));
      }
    }, (error) => {
      setFirebaseError(error.message);
    });

    const relayRef = ref(db, 'relay');
    const unsubRelay = onValue(relayRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setRelayData({
          relay1: typeof data.relay1 === 'boolean' ? data.relay1 : false,
          relay2: typeof data.relay2 === 'boolean' ? data.relay2 : false,
          relay3: typeof data.relay3 === 'boolean' ? data.relay3 : false,
          relay4: typeof data.relay4 === 'boolean' ? data.relay4 : false,
        });
      } else {
        // If empty on FB, initialize them
        update(relayRef, {
          relay1: false,
          relay2: false,
          relay3: false,
          relay4: false,
        }).catch(err => console.debug("Init relay fallback:", err));
      }
    }, (error) => {
      setFirebaseError(error.message);
    });

    const modeRef = ref(db, 'mode');
    const unsubMode = onValue(modeRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setModeData({
          name: data.name || 'NORMAL',
          active: typeof data.active === 'boolean' ? data.active : false,
        });
      } else {
        update(modeRef, {
          name: 'NORMAL',
          active: false,
        }).catch(err => console.debug("Init mode fallback:", err));
      }
    }, (error) => {
      setFirebaseError(error.message);
    });

    const deviceRef = ref(db, 'device');
    const unsubDevice = onValue(deviceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setDeviceData({
          status: data.status || 'offline',
          ipAddress: data.ipAddress || '192.168.1.100',
          lastSeen: data.lastSeen || '-',
        });
      } else {
        update(deviceRef, {
          status: 'online',
          ipAddress: '192.168.1.100',
          lastSeen: new Date().toLocaleString('id-ID'),
        }).catch(err => console.debug("Init device fallback:", err));
      }
    }, (error) => {
      setFirebaseError(error.message);
    });

    const logsRef = ref(db, 'logs');
    const unsubLogs = onValue(logsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loadedLogs: SystemLog[] = [];
        Object.entries(data).forEach(([key, value]: [string, any]) => {
          loadedLogs.push({
            id: key,
            timestamp: value.timestamp || '',
            message: value.message || '',
            type: value.type || 'info',
          });
        });
        // Sort showing latest logs first
        loadedLogs.sort((a, b) => b.id.localeCompare(a.id));
        setLogs(loadedLogs.slice(0, 30));
      } else {
        setLogs([]);
      }
    }, (error) => {
      setFirebaseError(error.message);
    });

    // Return exact requested cleanup functions
    return () => {
      unsubSensor();
      unsubRelay();
      unsubMode();
      unsubDevice();
      unsubLogs();
    };
  }, [isAuthenticated, isDemoMode]);

  return (
    <IoTContext.Provider value={{
      user,
      isAuthenticated,
      loading,
      sensorData,
      relayData,
      modeData,
      deviceData,
      logs,
      firebaseError,
      setFirebaseError,
      setRelay,
      setAllRelays,
      setLightMode,
      addLog,
      updateSensorData,
      updateDeviceStatus,
      isDemoMode,
      bypassAuthAsDemo,
    }}>
      {children}
    </IoTContext.Provider>
  );
};

export const useIoT = () => {
  const context = useContext(IoTContext);
  if (context === undefined) {
    throw new Error('useIoT must be used within an IoTProvider');
  }
  return context;
};
