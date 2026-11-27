export const MQTT_BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';
export const TOPIC_TELEMETRY = 'safepaw/euneiz/iot';
export const TOPIC_COMMAND = 'safepaw/euneiz/servo';

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline' | 'error';
export type ControlMode = 'auto' | 'manual';
export type WaterStatus = 'Seco' | 'Poca humedad' | 'Bastante agua';
export type ServoAngle = 0 | 90 | 180;

export interface DeviceState {
  mode: ControlMode | null;
  on: boolean | null;
}

export interface Telemetry {
  water: { value: number | null; status: WaterStatus | null };
  flameDetected: boolean | null;
  fan: DeviceState;
  buzzer: DeviceState;
  servo: { angle: number | null; mode: ControlMode | null };
  location: { latitude: number; longitude: number } | null;
  receivedAt: Date;
}

export const WATER_MAX = 255;

export const commands = {
  fan: {
    auto: () => ({ accion: 'ventilador', modo: 'automatico' }),
    manual: (on: boolean) => ({
      accion: 'ventilador',
      modo: 'manual',
      estado: on ? 'encender' : 'apagar',
    }),
  },
  servo: {
    auto: () => ({ accion: 'servo', modo: 'automatico' }),
    manual: (grados: ServoAngle) => ({ accion: 'servo', modo: 'manual', grados }),
  },
  buzzer: {
    auto: () => ({ accion: 'buzzer', modo: 'automatico' }),
    manual: (on: boolean) => ({
      accion: 'buzzer',
      modo: 'manual',
      estado: on ? 'encender' : 'apagar',
    }),
  },
};

type RawRecord = Record<string, unknown>;

const asRecord = (value: unknown): RawRecord | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as RawRecord) : null;

const toNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const toBoolean = (value: unknown): boolean | null => (typeof value === 'boolean' ? value : null);

const toMode = (value: unknown): ControlMode | null => {
  if (value === 'automatico') return 'auto';
  if (value === 'manual') return 'manual';
  return null;
};

const toWaterStatus = (value: unknown): WaterStatus | null => {
  if (typeof value !== 'string') return null;
  const text = value.trim().toLowerCase();
  if (text === 'seco') return 'Seco';
  if (text.startsWith('poca humedad')) return 'Poca humedad';
  if (text === 'bastante agua') return 'Bastante agua';
  return null;
};

export const parseTelemetry = (text: string): Telemetry | null => {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const root = asRecord(data);
  if (!root) return null;

  const agua = asRecord(root.sensor_agua);
  const llama = asRecord(root.sensor_llama);
  const servo = asRecord(root.servomotor);
  const ventilador = asRecord(root.ventilador);
  const buzzer = asRecord(root.buzzer);
  const ubicacion = asRecord(root.ubicacion);
  const latitude = toNumber(ubicacion?.latitud);
  const longitude = toNumber(ubicacion?.longitud);

  return {
    water: {
      value: toNumber(agua?.valor_analogico),
      status: toWaterStatus(agua?.estado),
    },
    flameDetected: toBoolean(llama?.llama_detectada),
    fan: { mode: toMode(ventilador?.modo), on: toBoolean(ventilador?.encendido) },
    buzzer: { mode: toMode(buzzer?.modo), on: toBoolean(buzzer?.activado) },
    servo: { angle: toNumber(servo?.grados), mode: toMode(servo?.modo) },
    location: latitude !== null && longitude !== null ? { latitude, longitude } : null,
    receivedAt: new Date(),
  };
};
