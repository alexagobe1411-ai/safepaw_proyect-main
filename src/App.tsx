import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import PetProfile from '@/components/dashboard/PetProfile';
import { useSafePawMqtt } from '@/hooks/useSafePawMqtt';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import MobileCarousel from '@/components/ui/MobileCarousel';
import WaterSensorCard from '@/components/sensors/WaterSensorCard';
import FlameSensorCard from '@/components/sensors/FlameSensorCard';
import LocationCard from '@/components/sensors/LocationCard';
import FanCard from '@/components/actuators/FanCard';
import ServoCard from '@/components/actuators/ServoCard';
import BuzzerCard from '@/components/actuators/BuzzerCard';
import type { DeviceState } from '@/lib/safepaw';
import AppearancePage, { type AppearanceTheme } from '@/components/dashboard/AppearancePage';
import { ICON_PACKS, type IconPack } from '@/components/dashboard/PetPackIcon';
import AuthPage from '@/components/dashboard/AuthPage';
import AccountPage from '@/components/dashboard/AccountPage';
import { supabase } from '@/lib/supabase';
import { type PetRow } from '@/lib/petProfile';

type Page = 'home' | 'account' | 'appearance' | 'login';
const readSetting = <T extends string,>(key: string, allowed: readonly T[], fallback: T): T => {
  try { const value = window.localStorage.getItem(key); return allowed.includes(value as T) ? value as T : fallback; } catch { return fallback; }
};
const NO_DEVICE: DeviceState = { mode: null, on: null };
const pageFromPath = (): Page => window.location.pathname === '/account' ? 'account' : window.location.pathname === '/settings/appearance' ? 'appearance' : window.location.pathname === '/login' ? 'login' : 'home';

function recoveryLinkError() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const code = hash.get('error_code') ?? query.get('error_code');
  if (code === 'otp_expired') return 'El enlace ha caducado o ya se ha utilizado. Solicita uno nuevo.';
  if (code || hash.has('error_description') || query.has('error_description')) {
    return 'No se pudo abrir el enlace. Solicita uno nuevo para recuperar tu contraseña.';
  }
  return '';
}

function App() {
  const { status, telemetry, publish } = useSafePawMqtt();
  const [linkError] = useState(recoveryLinkError);
  const [page, setPage] = useState<Page>(() => linkError ? 'login' : pageFromPath());
  const [recovering, setRecovering] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const userId = session?.user.id;
  const [petState, setPetState] = useState<{ userId: string; rows: PetRow[]; error: boolean } | null>(null);
  const [selection, setSelection] = useState<{ userId: string; petId: string } | null>(null);
  const currentPets = petState?.userId === userId ? petState : null;
  const pets = currentPets?.rows ?? [];
  const activePet = pets.find((pet) => selection?.userId === userId && pet.id === selection?.petId) ?? pets[0];
  const storedName = activePet?.profile_data?.name;
  const petName = typeof storedName === 'string' ? storedName.trim() : '';
  const selectPet = (petId: string) => { if (userId) setSelection({ userId, petId }); };
  const changePets = (update: (pets: PetRow[]) => PetRow[]) => {
    setPetState((current) => current && current.userId === userId ? { ...current, rows: update(current.rows) } : current);
  };

  useEffect(() => {
    if (!userId || !supabase) {
      setPetState(null);
      setSelection(null);
      return;
    }
    let active = true;
    void supabase.from('pet_profiles').select('id,profile_data').eq('user_id', userId)
      .order('updated_at', { ascending: true }).order('id').then(({ data, error }) => {
        if (active) setPetState({ userId, rows: (data ?? []) as PetRow[], error: Boolean(error) });
      });
    return () => { active = false; };
  }, [userId]);

  const [theme, setTheme] = useState<AppearanceTheme>(() => readSetting('safepaw-theme', ['light', 'dark', 'system'] as const, 'system'));
  const [iconPack, setIconPack] = useState<IconPack>(() => readSetting('safepaw-icon-pack', ICON_PACKS.map((option) => option.id), 'golden-retriever'));
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const connected = status === 'connected';

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setRecovering(true);
        if (window.location.pathname !== '/login') window.history.replaceState({}, '', '/login');
        setPage('login');
      }
      if (event === 'SIGNED_OUT') setRecovering(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const syncPage = () => setPage(pageFromPath());
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const syncSystemTheme = () => setSystemDark(media.matches);
    window.addEventListener('popstate', syncPage);
    media.addEventListener('change', syncSystemTheme);
    return () => { window.removeEventListener('popstate', syncPage); media.removeEventListener('change', syncSystemTheme); };
  }, []);

  const saveTheme = (next: AppearanceTheme) => { setTheme(next); try { window.localStorage.setItem('safepaw-theme', next); } catch { /* storage may be unavailable */ } };
  const saveIconPack = (next: IconPack) => { setIconPack(next); try { window.localStorage.setItem('safepaw-icon-pack', next); } catch { /* storage may be unavailable */ } };

  const navigate = (next: Page) => {
    const path = next === 'account' ? '/account' : next === 'appearance' ? '/settings/appearance' : next === 'login' ? '/login' : '/';
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={"app-shell" + (dark ? " theme-dark" : "")}>
      <div className="ambient" aria-hidden="true">
        <div className="ambient__glow ambient__glow--emerald" />
        <div className="ambient__glow ambient__glow--lime" />
        <div className="ambient__glow ambient__glow--orange" />
        <div className="ambient__grid" />
      </div>
      <div className="app-content">
        <DashboardHeader status={status} lastUpdate={telemetry?.receivedAt ?? null} page={page} onNavigate={navigate} isSignedIn={session !== null} onSignOut={async () => { await supabase?.auth.signOut(); }} />
        <main className="app-main">
          {page === 'home' ? <>
            {activePet && <PetProfile profile={activePet.profile_data ?? {}} />}
            <section className="dashboard-section">
              <h2 className="section-title">{petName ? `Entorno de ${petName}` : 'Entorno de tu mascota'}</h2>
              <p className="mobile-carousel-hint">Desliza para ver los sensores <span aria-hidden="true">→</span></p>
              <MobileCarousel className="telemetry-grid" label="sensores">
                <div className="telemetry-grid__wide">
                  <WaterSensorCard level={telemetry?.water.value ?? null} status={telemetry?.water.status ?? null} iconPack={iconPack} />
                </div>
                <FlameSensorCard detected={telemetry?.flameDetected ?? null} iconPack={iconPack} />
                <LocationCard latitude={telemetry?.location?.latitude ?? null} longitude={telemetry?.location?.longitude ?? null} />
              </MobileCarousel>
            </section>
            <section className="dashboard-section">
              <h2 className="section-title">Control del refugio</h2>
              <p className="mobile-carousel-hint">Desliza para ver los controles <span aria-hidden="true">→</span></p>
              <MobileCarousel className="actuator-grid" label="controles">
                <FanCard device={telemetry?.fan ?? NO_DEVICE} connected={connected} onCommand={publish} />
                <ServoCard angle={telemetry?.servo.angle ?? null} mode={telemetry?.servo.mode ?? null} connected={connected} onCommand={publish} />
                <BuzzerCard device={telemetry?.buzzer ?? NO_DEVICE} connected={connected} onCommand={publish} />
              </MobileCarousel>
            </section>
          </> : page === 'account' ? <AccountPage key={userId} session={session} pets={pets} selectedPetId={activePet?.id ?? null} selectPet={selectPet} changePets={changePets} loadError={currentPets?.error ?? false} loadingPets={Boolean(userId && !currentPets)} onLoginRequest={() => navigate('login')} /> : page === 'appearance' ? <AppearancePage theme={theme} iconPack={iconPack} onThemeChange={saveTheme} onIconPackChange={saveIconPack} /> : <AuthPage linkError={linkError} recovering={recovering} onPasswordUpdated={() => setRecovering(false)} onAuthenticated={() => navigate('account')} />}
        </main>
      </div>
    </div>
  );
}

export default App;
