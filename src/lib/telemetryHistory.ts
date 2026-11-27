import { supabase } from '@/lib/supabase';
import type { Telemetry } from '@/lib/safepaw';

export async function saveTelemetryReading(telemetry: Telemetry): Promise<boolean> {
  const client = supabase;
  if (!client) return false;

  const { error } = await client.from('telemetry_readings').insert({
    received_at: telemetry.receivedAt.toISOString(),
    water_value: telemetry.water.value,
    water_status: telemetry.water.status,
    flame_detected: telemetry.flameDetected,
    fan_mode: telemetry.fan.mode,
    fan_on: telemetry.fan.on,
    buzzer_mode: telemetry.buzzer.mode,
    buzzer_on: telemetry.buzzer.on,
    servo_angle: telemetry.servo.angle,
    servo_mode: telemetry.servo.mode,
    latitude: telemetry.location?.latitude ?? null,
    longitude: telemetry.location?.longitude ?? null,
  });

  if (error) {
    console.error('No se pudo guardar la lectura:', error.message);
    return false;
  }
  return true;
}
