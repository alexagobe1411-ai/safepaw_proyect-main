import { useCallback, useEffect, useRef, useState } from 'react';
import mqtt, { type MqttClient } from 'mqtt';
import { saveTelemetryReading } from '@/lib/telemetryHistory';
import {
  MQTT_BROKER_URL,
  TOPIC_COMMAND,
  TOPIC_TELEMETRY,
  parseTelemetry,
  type ConnectionStatus,
  type Telemetry,
} from '@/lib/safepaw';

const SAVE_INTERVAL_MS = 10_000;

export function useSafePawMqtt() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const clientRef = useRef<MqttClient | null>(null);
  const lastSavedRef = useRef(0);

  useEffect(() => {
    const client = mqtt.connect(MQTT_BROKER_URL, {
      clientId: `safepaw-web-${Math.random().toString(16).slice(2, 10)}`,
      clean: true,
      reconnectPeriod: 3000,
      connectTimeout: 10000,
    });
    clientRef.current = client;

    client.on('connect', () => {
      setStatus('connected');
      client.subscribe(TOPIC_TELEMETRY, { qos: 0 }, (err) => {
        if (err) setStatus('error');
      });
    });
    client.on('reconnect', () => setStatus('reconnecting'));
    client.on('offline', () => setStatus('offline'));
    client.on('close', () => setStatus((current) => (current === 'error' ? current : 'offline')));
    client.on('error', () => setStatus('error'));
    client.on('message', (topic, payload) => {
      if (topic !== TOPIC_TELEMETRY) return;
      const parsed = parseTelemetry(new TextDecoder().decode(payload));
      if (!parsed) return;
      setTelemetry(parsed);
      if (Date.now() - lastSavedRef.current >= SAVE_INTERVAL_MS) {
        lastSavedRef.current = Date.now();
        void saveTelemetryReading(parsed);
      }
    });

    return () => {
      client.end(true);
      clientRef.current = null;
    };
  }, []);

  const publish = useCallback((payload: object): boolean => {
    const client = clientRef.current;
    if (!client || !client.connected) return false;
    client.publish(TOPIC_COMMAND, JSON.stringify(payload), { qos: 0 });
    return true;
  }, []);

  return { status, telemetry, publish };
}
