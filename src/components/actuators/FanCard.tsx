import { Fan } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import ModeToggle from '@/components/ui/ModeToggle';
import PowerSwitch from '@/components/ui/PowerSwitch';
import { commands, type ControlMode, type DeviceState } from '@/lib/safepaw';

interface FanCardProps {
  device: DeviceState;
  connected: boolean;
  onCommand: (payload: object) => boolean;
}

const BLADE_ANGLES = [0, 90, 180, 270];

export default function FanCard({ device, connected, onCommand }: FanCardProps) {
  const ready = connected && device.mode !== null;
  const mode: ControlMode = device.mode ?? 'auto';
  const on = device.on === true;

  const changeMode = (next: ControlMode) => {
    onCommand(next === 'auto' ? commands.fan.auto() : commands.fan.manual(on));
  };

  const togglePower = (next: boolean) => {
    onCommand(commands.fan.manual(next));
  };

  const statusLabel = mode === 'auto' ? (on ? 'Automático · activo' : 'Automático · en espera') : on ? 'Encendido' : 'Apagado';

  return (
    <GlassCard accent="emerald" glowing={on}>
      <header className="card-header">
        <div className="card-heading">
          <div className="card-icon">
            <Fan className="icon" aria-hidden="true" />
          </div>
          <div>
            <h2 className="card-title">Ventilador</h2>
          </div>
        </div>
        <span className={`card-badge${on ? ' card-badge--active' : ''}`}>{statusLabel}</span>
      </header>

      <div className="fan-stage">
        <div className={`fan-ring${on ? ' fan-ring--on' : ''}`} />
        <svg viewBox="0 0 100 100" className={`fan-svg${on ? ' fan-svg--spin' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="fan-blade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          {BLADE_ANGLES.map((angle) => (
            <path
              key={angle}
              className="fan-blade"
              d="M50 50 C36 40 34 16 50 8 C66 16 64 40 50 50 Z"
              transform={`rotate(${angle} 50 50)`}
            />
          ))}
          <circle className="fan-hub" cx="50" cy="50" r="7" />
        </svg>
      </div>

      <div className="card-stack">
        <div>
          <p className="field-label">Modo</p>
          <ModeToggle mode={mode} onChange={changeMode} disabled={!ready} />
        </div>

        <div className={`control-row${mode === 'auto' ? ' control-row--muted' : ''}`}>
          <div>
            <p className="control-row__title">Encendido manual</p>
            <p className="control-row__hint">
              {mode === 'auto' ? 'Cambia a Manual para controlarlo' : 'Enciende o apaga el ventilador'}
            </p>
          </div>
          <PowerSwitch
            label="Encender ventilador"
            on={on}
            onChange={togglePower}
            disabled={!ready || mode === 'auto'}
          />
        </div>
      </div>
    </GlassCard>
  );
}
