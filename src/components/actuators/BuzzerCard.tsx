import { BellRing } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import ModeToggle from '@/components/ui/ModeToggle';
import PowerSwitch from '@/components/ui/PowerSwitch';
import { commands, type ControlMode, type DeviceState } from '@/lib/safepaw';

interface BuzzerCardProps {
  device: DeviceState;
  connected: boolean;
  onCommand: (payload: object) => boolean;
}

export default function BuzzerCard({ device, connected, onCommand }: BuzzerCardProps) {
  const ready = connected && device.mode !== null;
  const mode: ControlMode = device.mode ?? 'auto';
  const on = device.on === true;

  const changeMode = (next: ControlMode) => {
    onCommand(next === 'auto' ? commands.buzzer.auto() : commands.buzzer.manual(on));
  };

  const togglePower = (next: boolean) => {
    onCommand(commands.buzzer.manual(next));
  };

  const statusLabel = on ? 'Sonando' : mode === 'auto' ? 'Automático · en espera' : 'Silencio';

  return (
    <GlassCard accent="crimson" glowing={on}>
      <header className="card-header">
        <div className="card-heading">
          <div className="card-icon">
            <BellRing className="icon" aria-hidden="true" />
          </div>
          <div>
            <h2 className="card-title">Alarma</h2>
          </div>
        </div>
        <span className={`card-badge${on ? ' card-badge--active' : ''}`}>{statusLabel}</span>
      </header>

      <div className="buzzer-stage">
        {on && (
          <>
            <span className="buzzer-ring" />
            <span className="buzzer-ring buzzer-ring--inner" />
          </>
        )}
        <div className={`buzzer-core${on ? ' buzzer-core--on' : ''}`}>
          <BellRing className="icon icon--xl buzzer-core__icon" aria-hidden="true" />
        </div>
      </div>

      <div className="card-stack">
        <div>
          <p className="field-label">Modo</p>
          <ModeToggle mode={mode} onChange={changeMode} disabled={!ready} />
        </div>

        <div className={`control-row${mode === 'auto' ? ' control-row--muted' : ''}`}>
          <div>
            <p className="control-row__title">Alarma manual</p>
            <p className="control-row__hint">
              {mode === 'auto' ? 'Cambia a Manual para controlarla' : 'Activa o silencia la alarma'}
            </p>
          </div>
          <PowerSwitch
            label="Activar alarma"
            on={on}
            onChange={togglePower}
            disabled={!ready || mode === 'auto'}
          />
        </div>
      </div>
    </GlassCard>
  );
}
