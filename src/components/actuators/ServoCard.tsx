import { DoorClosed, DoorOpen } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import ModeToggle from '@/components/ui/ModeToggle';
import { commands, type ControlMode, type ServoAngle } from '@/lib/safepaw';

interface ServoCardProps {
  angle: number | null;
  mode: ControlMode | null;
  connected: boolean;
  onCommand: (payload: object) => boolean;
}

const CLOSED_ANGLE: ServoAngle = 0;
const OPEN_ANGLE: ServoAngle = 90;

export default function ServoCard({ angle, mode: deviceMode, connected, onCommand }: ServoCardProps) {
  const ready = connected && deviceMode !== null;
  const mode: ControlMode = deviceMode ?? 'auto';
  const isOpen = angle !== null && angle >= 45;
  const manualAngle = isOpen ? OPEN_ANGLE : CLOSED_ANGLE;
  const positionLabel = angle === null ? 'Esperando posición' : isOpen ? 'Puerta abierta' : 'Puerta cerrada';

  const changeMode = (next: ControlMode) => {
    onCommand(next === 'auto' ? commands.servo.auto() : commands.servo.manual(manualAngle));
  };

  const setDoor = (open: boolean) => {
    onCommand(commands.servo.manual(open ? OPEN_ANGLE : CLOSED_ANGLE));
  };

  return (
    <GlassCard accent="emerald">
      <header className="card-header">
        <div className="card-heading">
          <div className="card-icon"><DoorOpen className="icon" aria-hidden="true" /></div>
          <div>
            <h2 className="card-title">Puerta del refugio</h2>
          </div>
        </div>
        <span className="card-badge card-badge--value">
          {mode === 'auto' ? 'Automático' : angle === null ? 'Sin lectura' : isOpen ? 'Abierta' : 'Cerrada'}
        </span>
      </header>

      <div className={'door-display' + (angle === null ? ' door-display--unknown' : isOpen ? ' door-display--open' : ' door-display--closed')}>
        <div className="door-display__frame">
          <div className="door-display__panel"><span className="door-display__handle" /></div>
          <div className="door-display__threshold" />
        </div>
        <div className="door-display__caption">
          <span>{positionLabel}</span>
          <span className="door-display__angle">{angle === null ? '—' : angle + '°'}</span>
        </div>
      </div>

      <div className="card-stack">
        <div>
          <p className="field-label">Modo de funcionamiento</p>
          <ModeToggle mode={mode} onChange={changeMode} disabled={!ready} />
        </div>

        <div>
          <p className="field-label">Control manual de la puerta</p>
          <div className="door-controls">
            <button
              type="button"
              disabled={!ready || mode === 'auto'}
              onClick={() => setDoor(true)}
              aria-pressed={mode === 'manual' && isOpen}
              className={'door-button' + (mode === 'manual' && isOpen ? ' door-button--active' : '')}
            >
              <DoorOpen className="icon" aria-hidden="true" />
              Abrir
            </button>
            <button
              type="button"
              disabled={!ready || mode === 'auto'}
              onClick={() => setDoor(false)}
              aria-pressed={mode === 'manual' && angle === CLOSED_ANGLE}
              className={'door-button' + (mode === 'manual' && angle === CLOSED_ANGLE ? ' door-button--active' : '')}
            >
              <DoorClosed className="icon" aria-hidden="true" />
              Cerrar
            </button>
          </div>
          {mode === 'auto' && <p className="door-controls__hint">Cambia a Manual para abrir o cerrar la puerta.</p>}
        </div>
      </div>
    </GlassCard>
  );
}
