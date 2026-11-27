import { Flame } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import PetPackIcon, { type IconPack } from '@/components/dashboard/PetPackIcon';

interface FlameSensorCardProps { detected: boolean | null; iconPack: IconPack; }

export default function FlameSensorCard({ detected, iconPack }: FlameSensorCardProps) {
  const alert = detected === true;
  const stateClass = detected === null ? 'fire-dial--unknown' : alert ? 'fire-dial--alert' : 'fire-dial--safe';
  const stateLabel = detected === null ? 'Sin lectura' : alert ? 'Incendio detectado' : 'Sin incendio';

  return (
    <GlassCard className="telemetry-card telemetry-card--fire">
      <header className="card-header card-heading">
        <div className={'card-icon ' + (alert ? 'accent-crimson' : 'accent-rose')}>
          <Flame className="icon" aria-hidden="true" />
        </div>
        <div><h2 className="card-title">Zona de incendio</h2></div>
      </header>
      <div className="telemetry-visual-row">
        <div className={'fire-dial ' + stateClass} role="img" aria-label={stateLabel}>
          <span>{detected === null ? '—' : alert ? 'SOS' : 'OK'}</span>
        </div>
        <PetPackIcon pack={iconPack} className="telemetry-illustration telemetry-illustration--breed" />
      </div>
      <p className={'telemetry-note' + (alert ? ' telemetry-note--alert' : '')}>
        {detected === null
          ? 'Sin datos del sensor'
          : alert
            ? 'Llama detectada · revisa el área'
            : 'Sin llama · todo en orden'}
      </p>
    </GlassCard>
  );
}
