import { useEffect, useState } from 'react';
import { Clock, Menu, Wifi, WifiOff, X } from 'lucide-react';
import type { ConnectionStatus } from '@/lib/safepaw';

type DashboardPage = 'home' | 'account' | 'appearance' | 'login';
interface DashboardHeaderProps { status: ConnectionStatus; lastUpdate: Date | null; page: DashboardPage; onNavigate: (page: DashboardPage) => void; isSignedIn: boolean; onSignOut: () => void | Promise<void>; }

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  connecting: 'Conectando...', connected: 'Conectado', reconnecting: 'Reconectando...',
  offline: 'Sin conexión', error: 'Error de conexión',
};
const STATUS_STYLES: Record<ConnectionStatus, { badge: string; dot: string }> = {
  connecting: { badge: 'status-pill--warning', dot: 'status-dot--warning' },
  reconnecting: { badge: 'status-pill--warning', dot: 'status-dot--warning' },
  connected: { badge: 'status-pill--ok', dot: 'status-dot--ok' },
  offline: { badge: 'status-pill--error', dot: 'status-dot--error' },
  error: { badge: 'status-pill--error', dot: 'status-dot--error' },
};
const formatTime = (date: Date) => date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const formatAgo = (seconds: number) => {
  if (seconds < 5) return 'hace un momento';
  if (seconds < 60) return 'hace ' + seconds + ' s';
  return 'hace ' + Math.floor(seconds / 60) + ' min';
};

export default function DashboardHeader({ status, lastUpdate, page, onNavigate, isSignedIn, onSignOut }: DashboardHeaderProps) {
  const [now, setNow] = useState(() => Date.now());
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const styles = STATUS_STYLES[status];
  const connected = status === 'connected';

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="app-header__brand">
          <img className="brand-mark" src="/safepaw-logo.jpg" alt="" width={44} height={44} />
          <div><h1 className="app-header__title">SafePaw</h1><p className="app-header__subtitle">Cuidado conectado para mascotas</p></div>
        </div>
        <div className="app-header__status">
          <span role="status" className={'status-pill ' + styles.badge}>
            <span className={'status-dot ' + styles.dot + (connected ? ' status-dot--live' : '')} />
            {connected ? <Wifi className="icon icon--sm" aria-hidden="true" /> : <WifiOff className="icon icon--sm" aria-hidden="true" />}
            {STATUS_LABELS[status]}
          </span>
          <span className="meta-pill">
            <Clock className="icon icon--sm" aria-hidden="true" />
            {lastUpdate ? formatTime(lastUpdate) + ' (' + formatAgo(Math.floor((now - lastUpdate.getTime()) / 1000)) + ')' : 'Sin datos todavía'}
          </span>
        </div>
        <div className="app-header__menu">
          <button className="app-menu-button" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="safe-paw-menu" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          {menuOpen && <nav className="app-menu" id="safe-paw-menu" aria-label="Navegación principal">
            <button type="button" className={'app-menu__item' + (page === 'home' ? ' is-active' : '')} aria-current={page === 'home' ? 'page' : undefined} onClick={() => { onNavigate('home'); setMenuOpen(false); }}>Inicio</button>
            {isSignedIn && <button type="button" className={'app-menu__item' + (page === 'account' ? ' is-active' : '')} aria-current={page === 'account' ? 'page' : undefined} onClick={() => { onNavigate('account'); setMenuOpen(false); }}>Cuenta</button>}
            <button type="button" className={'app-menu__item' + (page === 'appearance' ? ' is-active' : '')} aria-current={page === 'appearance' ? 'page' : undefined} onClick={() => { onNavigate('appearance'); setMenuOpen(false); }}>Ajustes y apariencia</button>
            {isSignedIn ? <button type="button" className="app-menu__item" onClick={() => { void onSignOut(); setMenuOpen(false); }}>Cerrar sesión</button> : <button type="button" className={'app-menu__item' + (page === 'login' ? ' is-active' : '')} aria-current={page === 'login' ? 'page' : undefined} onClick={() => { onNavigate('login'); setMenuOpen(false); }}>Iniciar sesión</button>}
          </nav>}
        </div>
      </div>
    </header>
  );
}
