import { MapPin } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';

interface LocationCardProps { latitude: number | null; longitude: number | null; }

export default function LocationCard({ latitude, longitude }: LocationCardProps) {
  const hasLocation = latitude !== null && longitude !== null
    && Number.isFinite(latitude) && Number.isFinite(longitude)
    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  const mapUrl = hasLocation
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.008}%2C${Math.max(-90, latitude - 0.005)}%2C${longitude + 0.008}%2C${Math.min(90, latitude + 0.005)}&layer=mapnik&marker=${latitude}%2C${longitude}`
    : null;
  const openMapUrl = hasLocation
    ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`
    : null;

  return (
    <GlassCard className="telemetry-card telemetry-card--location">
      <header className="card-header card-heading">
        <div className="card-icon accent-indigo"><MapPin className="icon" aria-hidden="true" /></div>
        <div><h2 className="card-title">Ubicación</h2></div>
      </header>
      {hasLocation && mapUrl ? (
        <div className="location-map">
          <iframe
            className="location-map__frame"
            src={mapUrl}
            title={`Mapa de ubicación: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <a className="location-map__link" href={openMapUrl ?? undefined} target="_blank" rel="noreferrer">
            Ver mapa ampliado <span aria-hidden="true">↗</span>
          </a>
        </div>
      ) : (
        <>
          <div className="location-dial location-dial--unknown" role="img" aria-label="Ubicación no disponible">
            <span>—</span>
          </div>
          <p className="telemetry-note">Ubicación no disponible</p>
        </>
      )}
      {hasLocation && (
        <dl className="location-values">
          <div className="location-value"><dt className="field-label">Latitud</dt><dd>{latitude.toFixed(5)}</dd></div>
          <div className="location-value"><dt className="field-label">Longitud</dt><dd>{longitude.toFixed(5)}</dd></div>
        </dl>
      )}
    </GlassCard>
  );
}
