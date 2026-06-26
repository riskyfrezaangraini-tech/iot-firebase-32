export interface SensorData {
  temperature: number;
  humidity: number;
  lastUpdate: string;
}

export interface RelayData {
  relay1: boolean;
  relay2: boolean;
  relay3: boolean;
  relay4: boolean;
}

export interface ModeData {
  name: string;
  active: boolean;
}

export interface DeviceData {
  status: string;
  ipAddress: string;
  lastSeen: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

export type LightVariation = 'NORMAL' | 'KIRI_KANAN' | 'STROBO';
