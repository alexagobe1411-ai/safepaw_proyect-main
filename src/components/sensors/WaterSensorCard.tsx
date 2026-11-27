import type { CSSProperties } from 'react';
import { Droplets } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { WATER_MAX, type WaterStatus } from '@/lib/safepaw';
import PetPackIcon, { type IconPack } from '@/components/dashboard/PetPackIcon';

interface WaterSensorCardProps { level: number | null; status: WaterStatus | null; iconPack: IconPack; }
const STATUS_STYLES: Record<WaterStatus, string> = {
  Seco: 'water-status--dry', 'Poca humedad': 'water-status--low', 'Bastante agua': 'water-status--good',
};

export default function WaterSensorCard({ level, status, iconPack }: WaterSensorCardProps) {
  const isDry = status === 'Seco' || level === 0;
  const displayedLevel = isDry ? 0 : level;
  const visibleStatus: WaterStatus | null = isDry ? 'Seco' : status === 'Bastante agua' ? status : null;
  const percent = displayedLevel === null ? 0 : Math.min(100, Math.max(0, (displayedLevel / WATER_MAX) * 100));
  const dialStyle = { '--water-progress': percent + '%', '--water-wave-opacity': percent > 0 ? '1' : '0' } as CSSProperties;

  return (
    <GlassCard className="telemetry-card telemetry-card--water">
      <header className="card-header">
        <div className="card-heading">
          <div className="card-icon accent-cyan"><Droplets className="icon" aria-hidden="true" /></div>
          <div><h2 className="card-title">Nivel de agua</h2></div>
        </div>
        {visibleStatus && <span className={'water-status ' + STATUS_STYLES[visibleStatus]}>{visibleStatus}</span>}
      </header>
      <div className="telemetry-visual-row">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={WATER_MAX}
        aria-valuenow={displayedLevel ?? undefined}
        aria-valuetext={displayedLevel === null ? 'Esperando lectura' : displayedLevel + ' de ' + WATER_MAX}
        className="water-dial"
        style={dialStyle}
      >
        <div className="water-dial__face">
          <div className="water-dial__fill" aria-hidden="true" />
          <span className="water-dial__value">{displayedLevel === null ? '—' : displayedLevel}</span>
          <span className="water-dial__unit">/{WATER_MAX}</span>
        </div>
      </div>
      <PetPackIcon pack={iconPack} className="telemetry-illustration telemetry-illustration--breed" />
      </div>
    </GlassCard>
  );
}
