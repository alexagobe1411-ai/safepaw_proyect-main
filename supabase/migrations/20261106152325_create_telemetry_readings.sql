/*
# Create telemetry readings table

Stores a history of SafePaw device readings so past water levels, flame alerts,
actuator states and device locations can be kept beyond the live MQTT feed.

1. New Tables
- `telemetry_readings`: one row per saved device reading.
  - `id` (uuid, primary key)
  - `received_at` (timestamptz, when the dashboard received the reading)
  - `water_value` (integer, 0 to 255 analog water reading)
  - `water_status` (text, Seco / Poca humedad / Bastante agua)
  - `flame_detected` (boolean)
  - `fan_mode` (text, auto / manual), `fan_on` (boolean)
  - `buzzer_mode` (text, auto / manual), `buzzer_on` (boolean)
  - `servo_angle` (integer, 0 / 90 / 180), `servo_mode` (text, auto / manual)
  - `latitude`, `longitude` (double precision, approximate IP location)

2. Modified Tables
- None.

3. Security
- Row level security is enabled on `telemetry_readings`.
- The dashboard has no sign-in, so the anon and authenticated roles can read and insert rows.
- Update and delete are not granted, so saved history cannot be altered from the browser.

4. Important Notes
- Every column except `id` and `received_at` is nullable, because the device may omit a field.
- An index on `received_at` keeps history queries fast.
*/

CREATE TABLE IF NOT EXISTS telemetry_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  received_at timestamptz NOT NULL DEFAULT now(),
  water_value integer,
  water_status text,
  flame_detected boolean,
  fan_mode text,
  fan_on boolean,
  buzzer_mode text,
  buzzer_on boolean,
  servo_angle integer,
  servo_mode text,
  latitude double precision,
  longitude double precision
);

CREATE INDEX IF NOT EXISTS telemetry_readings_received_at_idx
  ON telemetry_readings (received_at DESC);

ALTER TABLE telemetry_readings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON telemetry_readings TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_telemetry_readings" ON telemetry_readings;
CREATE POLICY "anon_select_telemetry_readings" ON telemetry_readings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "anon_insert_telemetry_readings" ON telemetry_readings;
CREATE POLICY "anon_insert_telemetry_readings" ON telemetry_readings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
