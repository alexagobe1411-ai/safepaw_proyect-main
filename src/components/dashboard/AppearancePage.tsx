import { Check, Sun, Moon, Monitor } from 'lucide-react';
import PetPackIcon, { ICON_PACKS, type IconPack } from './PetPackIcon';

export type AppearanceTheme = 'light' | 'dark' | 'system';
interface AppearancePageProps {
  theme: AppearanceTheme;
  iconPack: IconPack;
  onThemeChange: (theme: AppearanceTheme) => void;
  onIconPackChange: (pack: IconPack) => void;
}
const THEMES: { id: AppearanceTheme; title: string; detail: string; Icon: typeof Sun }[] = [
  { id: 'light', title: 'Claro', detail: 'Luminoso y fácil de leer', Icon: Sun },
  { id: 'dark', title: 'Oscuro', detail: 'Más cómodo con poca luz', Icon: Moon },
  { id: 'system', title: 'Automático', detail: 'Sigue tu dispositivo', Icon: Monitor },
];
export default function AppearancePage({ theme, iconPack, onThemeChange, onIconPackChange }: AppearancePageProps) {
  return <section className="appearance-page" aria-labelledby="appearance-title">
    <header className="page-heading">
      <p className="pet-profile__eyebrow">PERSONALIZA TU ESPACIO</p>
      <h2 id="appearance-title">Ajustes y apariencia</h2>
      <p>Elige el aspecto de SafePaw y el compañero que te acompañará por la app.</p>
    </header>

    <section className="appearance-settings-section" aria-labelledby="theme-title">
      <div className="appearance-section-heading"><div><span className="appearance-kicker">PANTALLA</span><h3 id="theme-title">Tema de color</h3></div></div>
      <div className="appearance-theme-grid" role="radiogroup" aria-label="Tema de color">
        {THEMES.map(({ id, title, detail, Icon }) => <button key={id} type="button" role="radio" aria-checked={theme === id} className={'appearance-theme-card' + (theme === id ? ' is-selected' : '')} onClick={() => onThemeChange(id)}>
          <span className={'appearance-theme-swatch appearance-theme-swatch--' + id}><i /><i /><i /></span><span className="appearance-choice-copy"><strong>{title}</strong><small>{detail}</small></span><Icon className="appearance-theme-icon" aria-hidden="true" />{theme === id && <Check className="appearance-check" aria-hidden="true" />}
        </button>)}
      </div>
    </section>

    <section className="appearance-settings-section" aria-labelledby="pack-title">
      <div className="appearance-section-heading"><div><span className="appearance-kicker">ICONOGRAFÍA</span><h3 id="pack-title">Paquete de iconos</h3><p>Elige el dibujo que más se parezca a tu perro.</p></div></div>
      <div className="appearance-pack-grid" role="radiogroup" aria-label="Paquete de iconos">
        {ICON_PACKS.map(({ id, title }) => <button key={id} type="button" role="radio" aria-checked={iconPack === id} className={'appearance-pack-card' + (iconPack === id ? ' is-selected' : '')} onClick={() => onIconPackChange(id)}>
          <span className="appearance-pack-art"><PetPackIcon pack={id} /></span><strong>{title}</strong>{iconPack === id && <span className="appearance-pack-selected"><Check /></span>}
        </button>)}
      </div>
      <p className="appearance-footnote">Ilustraciones originales de la referencia, sin redibujar ni cambiar sus colores.</p>
    </section>
  </section>;
}
